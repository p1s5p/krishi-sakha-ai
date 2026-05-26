import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface ClimateProfile {
  id?: number;
  geo_id: number;
  climate_zone: string;
  rainfall: number;
  avg_temperature: number;
  humidity: number;
  heat_stress_risk: string;
  rainfall_pattern: string;
}

export const CLIMATE_TEMPLATES: { [key: string]: Omit<ClimateProfile, 'geo_id'> } = {
  kolhapur: {
    climate_zone: 'Sub-Tropical Humid',
    rainfall: 1050,
    avg_temperature: 26.8,
    humidity: 78,
    heat_stress_risk: 'Low',
    rainfall_pattern: 'Assured High Monsoon',
  },
  sangli: {
    climate_zone: 'Tropical Semi-Arid',
    rainfall: 580,
    avg_temperature: 30.5,
    humidity: 54,
    heat_stress_risk: 'Moderate to High',
    rainfall_pattern: 'Low & Eratic Monsoon',
  },
  pune: {
    climate_zone: 'Tropical Wet & Dry',
    rainfall: 740,
    avg_temperature: 25.6,
    humidity: 62,
    heat_stress_risk: 'Low to Moderate',
    rainfall_pattern: 'Moderate Monsoon',
  },
  nagpur: {
    climate_zone: 'Dry Sub-Humid / Tropical',
    rainfall: 1120,
    avg_temperature: 32.8,
    humidity: 48,
    heat_stress_risk: 'High',
    rainfall_pattern: 'High Monsoon',
  },
  nashik: {
    climate_zone: 'Semi-Arid Monsoon',
    rainfall: 680,
    avg_temperature: 24.5,
    humidity: 66,
    heat_stress_risk: 'Low',
    rainfall_pattern: 'Moderate Rainfall',
  },
  satara: {
    climate_zone: 'Sub-Tropical Wet & Dry',
    rainfall: 820,
    avg_temperature: 26.2,
    humidity: 68,
    heat_stress_risk: 'Low',
    rainfall_pattern: 'Moderate to High Rainfall',
  },
};

@Injectable()
export class ClimateService {
  constructor(private prisma: PrismaService) {}

  async getClimateProfile(geoId: number, district: string): Promise<ClimateProfile> {
    // 1. Attempt to fetch from database
    const dbProfile = await this.prisma.climate_profiles.findFirst({
      where: { geo_id: geoId },
    });

    if (dbProfile) {
      const cleanDistrict = district.trim().toLowerCase();
      const template = CLIMATE_TEMPLATES[cleanDistrict] || CLIMATE_TEMPLATES['kolhapur'];

      return {
        id: dbProfile.id,
        geo_id: dbProfile.geo_id,
        climate_zone: dbProfile.climate_zone,
        rainfall: dbProfile.rainfall,
        avg_temperature: dbProfile.avg_temperature,
        humidity: dbProfile.humidity,
        heat_stress_risk: template.heat_stress_risk,
        rainfall_pattern: template.rainfall_pattern,
      };
    }

    // 2. If not found, use template and save to database
    const cleanDistrict = district.trim().toLowerCase();
    const template = CLIMATE_TEMPLATES[cleanDistrict] || CLIMATE_TEMPLATES['kolhapur'];

    const newProfile = await this.prisma.climate_profiles.create({
      data: {
        geo_id: geoId,
        climate_zone: template.climate_zone,
        rainfall: template.rainfall,
        avg_temperature: template.avg_temperature,
        humidity: template.humidity,
      },
    });

    return {
      id: newProfile.id,
      geo_id: newProfile.geo_id,
      climate_zone: newProfile.climate_zone,
      rainfall: newProfile.rainfall,
      avg_temperature: newProfile.avg_temperature,
      humidity: newProfile.humidity,
      heat_stress_risk: template.heat_stress_risk,
      rainfall_pattern: template.rainfall_pattern,
    };
  }
}
