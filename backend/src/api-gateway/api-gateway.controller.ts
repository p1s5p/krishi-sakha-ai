import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  HttpException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiGatewayService } from './api-gateway.service';
import { AdvisoryService } from '../advisory/advisory.service';
import { WeatherService } from '../weather/weather.service';
import { CropsService } from '../crops/crops.service';
import { IntelligenceService } from '../intelligence/intelligence.service';
import { DealersService } from '../dealers/dealers.service';
import { GeminiService } from '../gemini/gemini.service';
import { RecommendationService } from '../products/recommendation/recommendation.service';
import { PrismaService } from '../prisma/prisma.service';
import { performance } from 'perf_hooks';

@Controller()
export class ApiGatewayController {
  constructor(
    private readonly apiService: ApiGatewayService,
    private readonly advisoryService: AdvisoryService,
    private readonly weatherService: WeatherService,
    private readonly cropsService: CropsService,
    private readonly intelligenceService: IntelligenceService,
    private readonly dealersService: DealersService,
    private readonly geminiService: GeminiService,
    private readonly recommendationService: RecommendationService,
    private readonly prisma: PrismaService,
  ) {}

  // ─── B2B Dashboard Key Configuration Endpoints (JWT Guarded) ───────────────

  @UseGuards(AuthGuard('jwt'))
  @Get('api/business/developer/keys')
  async getKeys(@Request() req: any) {
    return this.apiService.getKeysForBusiness(Number(req.user.userId));
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('api/business/developer/keys')
  @HttpCode(HttpStatus.CREATED)
  async createKey(@Request() req: any, @Body() body: { name: string }) {
    return this.apiService.generateApiKey(Number(req.user.userId), body.name);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('api/business/developer/keys/:id')
  async revokeKey(@Request() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.apiService.revokeApiKey(Number(req.user.userId), id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('api/business/developer/stats')
  async getStats(@Request() req: any) {
    return this.apiService.getUsageStats(Number(req.user.userId));
  }

  // ─── Versioned Enterprise Gateways (/api/v1/*) ─────────────────────────────

  @Get('api/v1/advisory')
  async getCropAdvisory(
    @Request() req: any,
    @Query('crop') crop?: string,
    @Query('district') district?: string,
    @Query('soil') soil?: string,
    @Query('language') language?: string,
  ) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;
    let errorMsg = null;

    try {
      if (!district) {
        throw new HttpException('Missing required query parameter: district', HttpStatus.BAD_REQUEST);
      }

      const currentMonth = new Date().getMonth();
      const season = currentMonth >= 5 && currentMonth <= 9 ? 'Kharif' : 'Rabi';

      const advisoryResult = await this.advisoryService.getCropAdvisory(
        district,
        season,
        soil || 'Black Cotton Soil',
        language || 'English',
        crop,
      );

      const recs = crop ? await this.recommendationService.getRecommendations(crop) : [];
      const weatherIntel = await this.weatherService.getWeatherIntelligence(district, crop);

      return {
        success: true,
        advisory: advisoryResult.data?.advisoryReport || '',
        recommendations: recs.slice(0, 5).map((r: any) => ({
          id: r.id,
          name: r.name,
          category: r.category,
          price: r.price,
          brand: r.brand,
          buy_link: r.buy_link,
        })),
        alerts: weatherIntel.advice || '',
      };
    } catch (err: any) {
      statusCode = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
      errorMsg = err.message;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/advisory', latency, statusCode, errorMsg);
    }
  }

  @Get('api/v1/weather')
  async getWeatherIntelligence(
    @Request() req: any,
    @Query('district') district?: string,
    @Query('crop') crop?: string,
  ) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;
    let errorMsg = null;

    try {
      if (!district) {
        throw new HttpException('Missing required query parameter: district', HttpStatus.BAD_REQUEST);
      }

      const weatherIntel = await this.weatherService.getWeatherIntelligence(district, crop);

      return {
        success: true,
        weather: weatherIntel.weather,
        advice: weatherIntel.advice,
        timestamp: new Date(),
      };
    } catch (err: any) {
      statusCode = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
      errorMsg = err.message;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/weather', latency, statusCode, errorMsg);
    }
  }

  @Get('api/v1/crops')
  async getCropSuitability(
    @Request() req: any,
    @Query('district') district?: string,
    @Query('crop') crop?: string,
  ) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;
    let errorMsg = null;

    try {
      const currentMonth = new Date().getMonth();
      const season = currentMonth >= 5 && currentMonth <= 9 ? 'Kharif' : 'Rabi';

      // Find matching crops from DB
      const queryFilter = crop
        ? { name: { contains: crop, mode: 'insensitive' } }
        : { season: { contains: season, mode: 'insensitive' } };

      const matchingCrops = await this.prisma.crops.findMany({
        where: queryFilter as any,
        take: 10,
      });

      return {
        success: true,
        district: district || 'All',
        season,
        crops: matchingCrops.map((c) => ({
          id: c.id,
          name: c.name,
          season: c.season,
          soil_type: c.soil_type,
          planting_guide: c.planting_guide,
        })),
      };
    } catch (err: any) {
      statusCode = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
      errorMsg = err.message;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/crops', latency, statusCode, errorMsg);
    }
  }

  @Get('api/v1/intelligence')
  async getRegionalIntelligence(
    @Request() req: any,
    @Query('district') district?: string,
  ) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;
    let errorMsg = null;

    try {
      const targetDistrict = district || 'Kolhapur';
      const alerts = await this.intelligenceService.getPredictiveAlerts(targetDistrict);
      const insights = await this.intelligenceService.getRegionalInsight(targetDistrict);

      return {
        success: true,
        district: targetDistrict,
        crop_trends: insights?.ai_summary || 'General crops demand is stable. BASAL fertilizer dosage suggested prior to sowing cycle.',
        disease_signals: alerts.disease_risks.map((d) => ({
          disease: d.disease,
          risk_score: d.risk_score,
          last_reported: d.last_reported,
        })),
        fertilizer_demand: alerts.seasonal_reminders,
      };
    } catch (err: any) {
      statusCode = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
      errorMsg = err.message;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/intelligence', latency, statusCode, errorMsg);
    }
  }

  @Get('api/v1/dealers')
  async getNearbyDealers(
    @Request() req: any,
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('district') district?: string,
    @Query('radius') radius?: string,
    @Query('limit') limit?: string,
  ) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;
    let errorMsg = null;

    try {
      const parsedLat = lat ? parseFloat(lat) : undefined;
      const parsedLng = lng ? parseFloat(lng) : undefined;
      const parsedRadius = radius ? parseInt(radius) : 15;
      const parsedLimit = limit ? parseInt(limit) : 5;

      const results = await this.dealersService.findNearby(
        parsedLat,
        parsedLng,
        parsedRadius,
        district,
        parsedLimit,
      );

      return {
        success: true,
        dealers: results,
      };
    } catch (err: any) {
      statusCode = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
      errorMsg = err.message;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/dealers', latency, statusCode, errorMsg);
    }
  }

  @Post('api/v1/chat')
  async consultAi(
    @Request() req: any,
    @Body() body: { message: string; district?: string; crop?: string },
  ) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;
    let errorMsg = null;

    try {
      if (!body.message) {
        throw new HttpException('Missing body parameter: message', HttpStatus.BAD_REQUEST);
      }

      const districtContext = body.district || 'Kolhapur';
      const cropContext = body.crop || 'General';

      const weather = await this.weatherService.getWeather(districtContext);
      const weatherDesc = weather?.weather?.[0]?.description || 'Clear skies';

      const prompt = `You are Krishi Sakha Enterprise AI Advisory Brain. A premium agribusiness client is requesting advanced agronomist recommendations.
      Context:
      - Location: ${districtContext}
      - Target Crop: ${cropContext}
      - Live Weather conditions: ${weatherDesc}

      Client Query: "${body.message}"

      Provide a practical, scientific, and highly detailed agricultural consultancy response.`;

      const response = await this.geminiService.generateRawPrompt(prompt);

      return {
        success: true,
        response,
        estimated_tokens: Math.round((body.message.length + response.length) / 4),
      };
    } catch (err: any) {
      statusCode = err.status || HttpStatus.INTERNAL_SERVER_ERROR;
      errorMsg = err.message;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/chat', latency, statusCode, errorMsg);
    }
  }

  @Get('api/v1/status')
  async getStatus(@Request() req: any) {
    const start = performance.now();
    let statusCode = HttpStatus.OK;

    try {
      return {
        success: true,
        status: 'operational',
        gateway: 'secure_shield_v1',
        uptime: process.uptime(),
        timestamp: new Date(),
      };
    } catch (err: any) {
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      throw err;
    } finally {
      const latency = Math.round(performance.now() - start);
      await this.apiService.logUsage(req.business.id, '/api/v1/status', latency, statusCode, null);
    }
  }
}
