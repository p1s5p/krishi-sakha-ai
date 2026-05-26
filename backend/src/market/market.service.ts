import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { RedisService } from '../common/services/redis.service';

@Injectable()
export class MarketService {
  private readonly logger = new Logger(MarketService.name);

  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
    private redis: RedisService
  ) {}

  async getLivePrices(location: string, cropName: string) {
    const cacheKey = `market:${cropName.toLowerCase()}:${(location || '').toLowerCase()}`;
    const cachedData = await this.redis.get<any[]>(cacheKey);
    
    if (cachedData) {
      this.logger.log(`Cache Hit: Market prices for ${cropName} in location ${location || 'generic'}`);
      return cachedData;
    }

    try {
      const apiKey = process.env.GOV_MARKET_API_KEY || '579b464db66ec23bdd00000194ef9b164f5145d0512b12bf2fe76ed5';
      const resourceId = process.env.GOV_MARKET_RESOURCE_ID || '9ef84268-d588-465a-a308-a864a43d0070';
      const apiUrl = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&limit=25&filters[commodity]=${encodeURIComponent(cropName)}`;
      
      const res = await fetch(apiUrl);
      if (res.ok) {
        const data = await res.json();
        let records = data.records || [];
        
        // Smart location filtering locally
        if (location && location.trim().length > 0) {
          const locLower = location.toLowerCase();
          const filtered = records.filter((r: any) => 
            r.district?.toLowerCase().includes(locLower) || 
            r.state?.toLowerCase().includes(locLower) || 
            r.market?.toLowerCase().includes(locLower)
          );
          if (filtered.length > 0) {
            records = filtered;
          }
        }

        // Supabase DB Realtime Ticker Sync
        try {
          const cropObj = await this.prisma.crops.findFirst({
            where: {
              name: {
                contains: cropName,
                mode: 'insensitive'
              }
            }
          });

          if (cropObj && records.length > 0) {
            for (const record of records.slice(0, 3)) {
              const modalPrice = record.modal_price ? parseFloat(record.modal_price) : 0;
              const marketLoc = `${record.market || 'Generic'}, ${record.district || 'District'}, ${record.state || 'State'}`;
              
              let recordDate = new Date();
              if (record.arrival_date) {
                const parts = record.arrival_date.split('/');
                if (parts.length === 3) {
                  recordDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
                }
              }

              const existingRecord = await this.prisma.market_prices.findFirst({
                where: {
                  crop_id: cropObj.id,
                  market_location: marketLoc
                }
              });

              if (existingRecord) {
                await this.prisma.market_prices.update({
                  where: { id: existingRecord.id },
                  data: {
                    price_per_quintal: modalPrice,
                    date_recorded: recordDate
                  }
                });
              } else {
                await this.prisma.market_prices.create({
                  data: {
                    crop_id: cropObj.id,
                    market_location: marketLoc,
                    price_per_quintal: modalPrice,
                    date_recorded: recordDate
                  }
                });
              }
            }
            this.logger.log(`Synced ${Math.min(records.length, 3)} Agmarknet live price records to Supabase market_prices.`);
          }
        } catch (syncErr) {
          this.logger.warn(`Failed to sync market records to database: ${syncErr.message}`);
        }

        // Cache for 15 minutes
        await this.redis.set(cacheKey, records, 900);
        this.logger.log(`Cache Set: Market prices for ${cropName}`);
        
        return records;
      }
    } catch (e) { 
      this.logger.error(`Failed to fetch market prices for ${cropName}:`, e.message);
    }
    return [];
  }

  async getMarketInsights(cropName: string, location: string) {
    const rawGovData = await this.getLivePrices(location, cropName);
    
    let govDataStr = "No live mandi data available for this query at the moment.";
    if (rawGovData && rawGovData.length > 0) {
      govDataStr = JSON.stringify(rawGovData.map((r: any) => ({
         state: r.state,
         district: r.district,
         market: r.market,
         commodity: r.commodity,
         variety: r.variety,
         arrival_date: r.arrival_date,
         min_price: r.min_price,
         max_price: r.max_price,
         modal_price: r.modal_price
      })));
    }

    const prompt = `
      You are an expert Indian agricultural commodity market analyst.
      LIVE Mandi Data: ${govDataStr}
      Crop: ${cropName}
      Location: ${location || 'India (General)'}

      Provide:
      1. Price range (INR per quintal).
      2. Price trends.
      3. Expected future trends (1-2 months).
      4. "Best Time to Sell" recommendation.
    `;

    const insights = await this.gemini.generateRawPrompt(prompt);
    
    return { 
      insights,
      liveData: rawGovData
    };
  }
}
