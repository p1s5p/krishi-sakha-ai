import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface SoilProfile {
  id?: number;
  geo_id: number;
  soil_type: string;
  ph_level: number;
  nutrient_score: number;
  fertility: string;
  texture: string;
  drainage: string;
  potassium: string;
  phosphorus: string;
  nitrogen: string;
}

export const SOIL_TEMPLATES: { [key: string]: Omit<SoilProfile, 'geo_id'> } = {
  kolhapur: {
    soil_type: 'Black Cotton Soil',
    ph_level: 7.2,
    nutrient_score: 85,
    fertility: 'High',
    texture: 'Clayey-Heavy',
    drainage: 'Moderate',
    potassium: 'High',
    phosphorus: 'Moderate',
    nitrogen: 'Moderate',
  },
  sangli: {
    soil_type: 'Medium Black Soil',
    ph_level: 7.8,
    nutrient_score: 72,
    fertility: 'Medium',
    texture: 'Loamy Clay',
    drainage: 'Good',
    potassium: 'Moderate',
    phosphorus: 'High',
    nitrogen: 'Low',
  },
  pune: {
    soil_type: 'Reddish Brown Soil',
    ph_level: 6.8,
    nutrient_score: 78,
    fertility: 'Medium-High',
    texture: 'Sandy Loam',
    drainage: 'Excellent',
    potassium: 'Moderate',
    phosphorus: 'Moderate',
    nitrogen: 'Moderate',
  },
  nagpur: {
    soil_type: 'Deep Black Clay Soil',
    ph_level: 7.5,
    nutrient_score: 90,
    fertility: 'High',
    texture: 'Clayey',
    drainage: 'Poor to Moderate',
    potassium: 'High',
    phosphorus: 'Moderate',
    nitrogen: 'High',
  },
  nashik: {
    soil_type: 'Red Sandy Loam',
    ph_level: 6.5,
    nutrient_score: 80,
    fertility: 'High',
    texture: 'Sandy Clay Loam',
    drainage: 'Good',
    potassium: 'Moderate',
    phosphorus: 'Moderate',
    nitrogen: 'High',
  },
  satara: {
    soil_type: 'Red Clayey Soil',
    ph_level: 6.9,
    nutrient_score: 70,
    fertility: 'Medium',
    texture: 'Clay Loam',
    drainage: 'Good',
    potassium: 'Low',
    phosphorus: 'Moderate',
    nitrogen: 'Moderate',
  },
};

@Injectable()
export class SoilService {
  constructor(private prisma: PrismaService) {}

  async getSoilProfile(geoId: number, district: string): Promise<SoilProfile> {
    // 1. Attempt to fetch from database
    const dbProfile = await this.prisma.soil_profiles.findFirst({
      where: { geo_id: geoId },
    });

    if (dbProfile) {
      // Decode drainage/texture/potassium/etc. from soil_type or fertility if we want, or fallback to district template parameters
      const cleanDistrict = district.trim().toLowerCase();
      const template = SOIL_TEMPLATES[cleanDistrict] || SOIL_TEMPLATES['kolhapur'];
      
      return {
        id: dbProfile.id,
        geo_id: dbProfile.geo_id,
        soil_type: dbProfile.soil_type,
        ph_level: dbProfile.ph_level,
        nutrient_score: dbProfile.nutrient_score || template.nutrient_score,
        fertility: dbProfile.fertility || template.fertility,
        texture: template.texture,
        drainage: template.drainage,
        potassium: template.potassium,
        phosphorus: template.phosphorus,
        nitrogen: template.nitrogen,
      };
    }

    // 2. If not found, use template and save to database
    const cleanDistrict = district.trim().toLowerCase();
    const template = SOIL_TEMPLATES[cleanDistrict] || SOIL_TEMPLATES['kolhapur'];

    const newProfile = await this.prisma.soil_profiles.create({
      data: {
        geo_id: geoId,
        soil_type: template.soil_type,
        ph_level: template.ph_level,
        nutrient_score: template.nutrient_score,
        fertility: template.fertility,
      },
    });

    return {
      id: newProfile.id,
      geo_id: newProfile.geo_id,
      soil_type: newProfile.soil_type,
      ph_level: newProfile.ph_level,
      nutrient_score: newProfile.nutrient_score || template.nutrient_score,
      fertility: newProfile.fertility || template.fertility,
      texture: template.texture,
      drainage: template.drainage,
      potassium: template.potassium,
      phosphorus: template.phosphorus,
      nitrogen: template.nitrogen,
    };
  }
}
