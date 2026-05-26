import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class IntelligenceService {
  private readonly logger = new Logger(IntelligenceService.name);

  // In-memory cache (simple, no Redis dependency needed)
  private feedCache = new Map<string, { data: any; expiry: number }>();
  private alertCache = new Map<string, { data: any; expiry: number }>();

  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
  ) {}

  // ─── Cron: Aggregate Hyperlocal Data Every 12 Hours ────────────────────

  @Cron(CronExpression.EVERY_12_HOURS)
  async aggregateHyperlocalData() {
    this.logger.log('Starting hyperlocal intelligence aggregation...');

    // 1. Group queries by region and crop (deduplicated)
    const regionalCropData: any[] = await this.prisma.$queryRaw`
      SELECT location, crop_name, COUNT(*) as frequency
      FROM user_interactions
      WHERE location IS NOT NULL AND crop_name IS NOT NULL
        AND timestamp > NOW() - INTERVAL '48 hours'
      GROUP BY location, crop_name
    `;

    for (const data of regionalCropData) {
      // Upsert instead of create to avoid metric explosion
      const existing = await this.prisma.aggregated_metrics.findFirst({
        where: {
          region: data.location,
          metric_type: 'crop_trend',
          metric_key: data.crop_name,
        },
        orderBy: { timestamp: 'desc' },
      });

      if (existing) {
        await this.prisma.aggregated_metrics.update({
          where: { id: existing.id },
          data: { value: Number(data.frequency), timestamp: new Date() },
        });
      } else {
        await this.prisma.aggregated_metrics.create({
          data: {
            region: data.location,
            metric_type: 'crop_trend',
            metric_key: data.crop_name,
            value: Number(data.frequency),
            confidence_score: 0.85,
          },
        });
      }
    }

    // 2. Detect Disease Spikes
    const diseaseSpikes: any[] = await this.prisma.$queryRaw`
      SELECT location, query as disease, COUNT(*) as frequency
      FROM user_interactions
      WHERE intent = 'DISEASE' AND timestamp > NOW() - INTERVAL '7 days'
        AND location IS NOT NULL
      GROUP BY location, query
    `;

    for (const spike of diseaseSpikes) {
      if (Number(spike.frequency) >= 3) {
        await this.prisma.aggregated_metrics.create({
          data: {
            region: spike.location,
            metric_type: 'disease_spike',
            metric_key: spike.disease,
            value: Number(spike.frequency),
            confidence_score: 0.9,
          },
        });
      }
    }

    // 3. Generate AI Summaries for active regions
    const uniqueRegions = [...new Set(regionalCropData.map((d) => d.location))];
    for (const region of uniqueRegions.slice(0, 5)) {
      // Limit to 5 regions per run to avoid quota
      await this.generateRegionalSummary(region).catch(() => {});
    }

    // Clear caches after aggregation
    this.feedCache.clear();
    this.alertCache.clear();
    this.logger.log('Intelligence aggregation complete.');
  }

  // ─── Regional Summary Generation ─────────────────────────────────────────

  async generateRegionalSummary(region: string) {
    const metrics = await this.prisma.aggregated_metrics.findMany({
      where: { region },
      orderBy: { timestamp: 'desc' },
      take: 15,
    });

    if (metrics.length === 0) return;

    const metricsStr = metrics
      .map((m) => `${m.metric_type}: ${m.metric_key} (score: ${m.value.toFixed(0)})`)
      .join(', ');

    const prompt = `You are an expert Geospatial Agricultural Analyst for Maharashtra, India.
Analyze this regional data for "${region}" district:
${metricsStr}

Generate exactly 2 highly actionable insights for farmers in this region.
Format: Start each with an emoji. Keep each under 20 words. Focus on what farmers should do NOW.
Example: "🌾 Sugarcane demand rising 30% — check soil moisture before next irrigation cycle."`;

    try {
      const summary = await this.gemini.generateRawPrompt(prompt);
      await this.prisma.region_insights.create({
        data: { region, ai_summary: summary, trend_score: 0.75 },
      });
    } catch (e) {
      this.logger.warn(`Summary generation failed for ${region}: ${e.message}`);
    }
  }

  // ─── Personalized Farmer Feed ─────────────────────────────────────────────

  async generatePersonalizedFeed(userId: number): Promise<{
    advisory: string[];
    alerts: string[];
    market_tips: string[];
  }> {
    const cacheKey = `feed_${userId}`;
    const cached = this.feedCache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) return cached.data;

    // Fetch farmer profile
    const profile = await this.prisma.farmer_profiles.findFirst({
      where: { user_id: userId },
      include: { users: true },
    });

    const district = profile?.district ?? 'Kolhapur';
    const crops = profile?.current_crops ?? 'Sugarcane, Cotton';
    const soilType = profile?.soil_type ?? 'Black Cotton Soil';

    // Get regional insights for their district
    const regionInsight = await this.prisma.region_insights.findFirst({
      where: { region: { contains: district, mode: 'insensitive' } },
      orderBy: { timestamp: 'desc' },
    });

    // Get recent alerts for their district
    const recentSpikes = await this.prisma.aggregated_metrics.findMany({
      where: {
        region: { contains: district, mode: 'insensitive' },
        metric_type: 'disease_spike',
      },
      orderBy: { timestamp: 'desc' },
      take: 3,
    });

    // Get market prices for their crops
    const cropNames = crops.split(',').map((c) => c.trim());
    const marketPrices = await this.prisma.market_prices.findMany({
      where: { crops: { name: { in: cropNames } } },
      include: { crops: true },
      orderBy: { date_recorded: 'desc' },
      take: 5,
    });

    // Detect current season
    const month = new Date().getMonth();
    const season =
      month >= 5 && month <= 9 ? 'Kharif (Monsoon)' : month >= 10 || month <= 1 ? 'Rabi (Winter)' : 'Zaid (Summer)';

    // Build personalized advisory feed from data
    const advisory: string[] = [];
    const alerts: string[] = [];
    const market_tips: string[] = [];

    if (regionInsight?.ai_summary) {
      regionInsight.ai_summary.split('\n').forEach((line) => {
        if (line.trim()) advisory.push(line.trim());
      });
    }

    // Fallback advisory if no AI summary available
    if (advisory.length === 0) {
      advisory.push(
        `🌾 ${season} season is active. Ensure timely sowing for ${cropNames[0] ?? 'your crops'}.`,
        `🧪 Soil type "${soilType}" in ${district} — schedule pH testing before next fertilizer dose.`,
        `💧 Monitor irrigation scheduling — check soil moisture before watering in current weather.`,
      );
    }

    // Disease spike alerts
    for (const spike of recentSpikes) {
      alerts.push(
        `⚠️ ${spike.metric_key} disease activity detected in ${district} — inspect crops early morning.`,
      );
    }
    if (alerts.length === 0) {
      alerts.push(`✅ No major disease outbreaks reported in ${district} this week.`);
    }

    // Market tips
    for (const mp of marketPrices) {
      const price = mp.price_per_quintal ? `₹${Number(mp.price_per_quintal).toFixed(0)}/qtl` : 'price updating';
      market_tips.push(
        `📊 ${mp.crops?.name ?? 'Crop'} at ${mp.market_location ?? 'local mandi'}: ${price}`,
      );
    }
    if (market_tips.length === 0) {
      market_tips.push(`📊 Check local mandi prices before selling — prices fluctuate weekly.`);
    }

    const result = { advisory, alerts, market_tips };
    this.feedCache.set(cacheKey, { data: result, expiry: Date.now() + 30 * 60 * 1000 }); // 30 min cache
    return result;
  }

  // ─── Predictive Alerts Per District ──────────────────────────────────────

  async getPredictiveAlerts(district: string): Promise<{
    disease_risks: any[];
    weather_advisories: string[];
    seasonal_reminders: string[];
  }> {
    const cacheKey = `alerts_${district}`;
    const cached = this.alertCache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) return cached.data;

    const spikes = await this.prisma.aggregated_metrics.findMany({
      where: {
        region: { contains: district, mode: 'insensitive' },
        metric_type: 'disease_spike',
        timestamp: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { value: 'desc' },
      take: 5,
    });

    const month = new Date().getMonth();
    const season = month >= 5 && month <= 9 ? 'Kharif' : 'Rabi';

    const seasonalReminders =
      season === 'Kharif'
        ? [
            '🌧️ Kharif season: Ensure drainage channels are clear before heavy rains.',
            '🌱 June-July is prime sowing window for Sugarcane, Cotton, and Soybean.',
            '🐛 Monitor stem borer and aphid activity closely in high-humidity weeks.',
          ]
        : [
            '❄️ Rabi season: Protect wheat and chickpea from frost in low-temperature nights.',
            '💧 Rabi crops need precise irrigation — avoid waterlogging in clayey soils.',
            '🌾 Ensure basal fertilizer (DAP) is applied at sowing time for best yield.',
          ];

    const result = {
      disease_risks: spikes.map((s) => ({
        disease: s.metric_key,
        risk_score: Math.min(100, s.value * 10),
        district,
        last_reported: s.timestamp,
      })),
      weather_advisories: [
        `🌡️ ${district}: Monitor temperature variations — adjust irrigation schedule accordingly.`,
        `☁️ Check IMD forecasts regularly at mausam.imd.gov.in for rain predictions.`,
      ],
      seasonal_reminders: seasonalReminders,
    };

    this.alertCache.set(cacheKey, { data: result, expiry: Date.now() + 60 * 60 * 1000 }); // 1hr cache
    return result;
  }

  // ─── Business Opportunity Map ─────────────────────────────────────────────

  async getBusinessOpportunityMap(): Promise<any[]> {
    const districtDemand: any[] = await this.prisma.$queryRaw`
      SELECT
        region as district,
        CAST(SUM(CASE WHEN metric_type = 'crop_trend' THEN value ELSE 0 END) AS FLOAT) as crop_demand,
        CAST(SUM(CASE WHEN metric_type = 'disease_spike' THEN value ELSE 0 END) AS FLOAT) as disease_activity,
        CAST(COUNT(DISTINCT metric_key) AS INT) as unique_crops
      FROM aggregated_metrics
      WHERE timestamp > NOW() - INTERVAL '30 days'
      GROUP BY region
      ORDER BY crop_demand DESC
      LIMIT 20
    `;

    // Get dealer counts per district
    const dealerCounts: any[] = await this.prisma.$queryRaw`
      SELECT district, CAST(COUNT(*) AS INT) as dealer_count
      FROM dealers
      WHERE is_active = true AND district IS NOT NULL
      GROUP BY district
    `;

    const dealerMap = new Map(dealerCounts.map((d) => [d.district?.toLowerCase(), Number(d.dealer_count ?? 0)]));

    return districtDemand.map((row) => {
      const cropDemand = parseFloat(row.crop_demand ?? 0);
      const diseaseActivity = parseFloat(row.disease_activity ?? 0);
      const uniqueCrops = parseInt(row.unique_crops ?? 0);
      const dealerCount = dealerMap.get(row.district?.toLowerCase()) ?? 0;
      const demandScore = cropDemand + diseaseActivity * 2;
      const opportunityScore =
        dealerCount === 0 ? demandScore * 1.5 : demandScore / Math.max(dealerCount, 1);

      return {
        district: row.district,
        crop_demand: cropDemand,
        disease_activity: diseaseActivity,
        unique_crops: uniqueCrops,
        dealer_count: dealerCount,
        opportunity_score: isNaN(opportunityScore) ? 0 : Math.round(opportunityScore * 10) / 10,
        coverage_gap: dealerCount < 3 ? 'HIGH' : dealerCount < 8 ? 'MEDIUM' : 'LOW',
      };
    });
  }

  // ─── Existing Methods Preserved ──────────────────────────────────────────

  async getBusinessIntelligence() {
    const topRegions = await this.prisma.aggregated_metrics.groupBy({
      by: ['region'],
      _count: { region: true },
      orderBy: { _count: { region: 'desc' } },
      take: 5,
    });

    const diseaseOutbreaks = await this.prisma.aggregated_metrics.findMany({
      where: { metric_type: 'disease_spike' },
      orderBy: { timestamp: 'desc' },
      take: 10,
    });

    const cropTrends = await this.prisma.aggregated_metrics.findMany({
      where: { metric_type: 'crop_trend' },
      orderBy: { value: 'desc' },
      take: 10,
    });

    return { topRegions, diseaseOutbreaks, cropTrends };
  }

  async getRegionalInsight(region: string) {
    return this.prisma.region_insights.findFirst({
      where: { region },
      orderBy: { timestamp: 'desc' },
    });
  }
}
