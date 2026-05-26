import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { RecommendationService } from '../products/recommendation/recommendation.service';
import { GeoLocationService } from '../soil-climate/services/geolocation.service';
import { SoilService } from '../soil-climate/services/soil.service';
import { ClimateService } from '../soil-climate/services/climate.service';

@Injectable()
export class AdvisoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geminiService: GeminiService,
    private readonly recommendationService: RecommendationService,
    private readonly geoService: GeoLocationService,
    private readonly soilService: SoilService,
    private readonly climateService: ClimateService,
  ) {}

  async getCropAdvisory(location: string, season: string, soilType: string, preferredLanguage: string = 'English', cropName?: string) {
    // 1. Resolve soil and climate context based on location name
    let soilDetails = '';
    let climateDetails = '';
    let derivedSoilType = soilType;

    try {
      const resolved = await this.geoService.resolveLocation(undefined, undefined, location);
      const soil = await this.soilService.getSoilProfile(resolved.id!, resolved.district);
      const climate = await this.climateService.getClimateProfile(resolved.id!, resolved.district);

      derivedSoilType = soil.soil_type;
      soilDetails = `Soil Type: ${soil.soil_type}, Soil Texture: ${soil.texture}, pH Level: ${soil.ph_level}, Drainage: ${soil.drainage}, Fertility: ${soil.fertility}, Nitrogen: ${soil.nitrogen}, Phosphorus: ${soil.phosphorus}, Potassium: ${soil.potassium}`;
      climateDetails = `Climate Zone: ${climate.climate_zone}, Average Annual Rainfall: ${climate.rainfall}mm, Climate Heat Stress Risk: ${climate.heat_stress_risk}, Rainfall Pattern: ${climate.rainfall_pattern}, Avg Temp: ${climate.avg_temperature}°C, Average Humidity: ${climate.humidity}%`;
    } catch (e) {
      console.warn('⚠️ Error resolving soil and climate details for advisory. Using defaults.', e);
    }

    // 2. Fetch relevant crops from PostgreSQL based on cropName, season and soil type
    const potentialCrops = await this.prisma.crops.findMany({
      where: cropName ? {
        name: { contains: cropName, mode: 'insensitive' }
      } : {
        OR: [
          { season: { contains: season, mode: 'insensitive' } },
          { soil_type: { contains: derivedSoilType, mode: 'insensitive' } }
        ]
      },
      take: 5
    });

    const cropContext = potentialCrops.map(c => 
      `Crop: ${c.name}, Season: ${c.season}, Soil: ${c.soil_type}, Guide: ${c.planting_guide}`
    ).join('\n---\n');

    // 3. Formulate Prompt for Gemini injecting DB Context
    const prompt = `
You are an expert AI Crop Advisor. You must suggest the best crop to plant and provide specialized agricultural advisory.
${cropName ? `The user is specifically asking about planting: ${cropName}.` : ''}

User Conditions:
- Location: ${location}
- Season: ${season}
- Soil Type (User Input): ${soilType}
- Response Language: ${preferredLanguage}

Geospatial Intelligence Context:
- Detected Soil Profile: ${soilDetails || 'Not available'}
- Detected Climate Profile: ${climateDetails || 'Not available'}

Database Knowledge Context (Use this to support your answer if relevant):
${cropContext || 'No specific localized data available in the DB.'}

Provide a structured, practical, and highly localized crop advisory report covering:
1. Recommended crops ${cropName ? `(focus on ${cropName} and its compatibility)` : ''} based on compatibility with the detected soil type (${derivedSoilType}) and climate zone.
2. Localized sowing timelines.
3. Preparation needed for soil type ${derivedSoilType} (considering texture, pH, drainage, and nitrogen/phosphorus/potassium levels).
4. Localized irrigation guidance (considering rainfall patterns and humidity).
5. Fertilizer recommendations tailored to soil fertility and nutrient scores.
6. Expected yield timelines.
`;

    // 4. Request Gemini AI Response
    const aiResponse = await this.geminiService.generateRawPrompt(prompt);
    
    return {
      success: true,
      data: {
        matchesFromDatabase: potentialCrops.length,
        advisoryReport: aiResponse,
        soilProfile: soilDetails ? { soilType: derivedSoilType } : null,
      }
    };
  }
}
