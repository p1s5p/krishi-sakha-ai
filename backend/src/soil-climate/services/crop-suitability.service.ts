import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SoilProfile } from './soil.service';
import { ClimateProfile } from './climate.service';

export interface CropSuitabilityResult {
  cropId: number;
  cropName: string;
  score: number;
  soilMatch: number;
  climateMatch: number;
  rainfallMatch: number;
  seasonMatch: number;
  soilStatus: string;
  climateStatus: string;
  rainfallStatus: string;
  seasonStatus: string;
}

interface CropOptimalThresholds {
  minRainfall: number;
  maxRainfall: number;
  minTemp: number;
  maxTemp: number;
  preferredSoilTypes: string[];
}

const CROP_THRESHOLDS: { [key: string]: CropOptimalThresholds } = {
  'rice (paddy)': { minRainfall: 1000, maxRainfall: 1500, minTemp: 22, maxTemp: 35, preferredSoilTypes: ['clayey loam', 'alluvial', 'clay', 'black cotton'] },
  'wheat': { minRainfall: 500, maxRainfall: 850, minTemp: 12, maxTemp: 25, preferredSoilTypes: ['loamy', 'clayey loamy', 'loam', 'reddish brown'] },
  'sugarcane': { minRainfall: 1100, maxRainfall: 1800, minTemp: 23, maxTemp: 38, preferredSoilTypes: ['loamy', 'deep black', 'black cotton', 'clayey'] },
  'cotton': { minRainfall: 600, maxRainfall: 1100, minTemp: 20, maxTemp: 32, preferredSoilTypes: ['black cotton', 'regur', 'alluvial', 'clay loam'] },
  'maize (corn)': { minRainfall: 600, maxRainfall: 1000, minTemp: 18, maxTemp: 30, preferredSoilTypes: ['loamy', 'sandy loam', 'loam', 'alluvial'] },
  'potato': { minRainfall: 400, maxRainfall: 800, minTemp: 14, maxTemp: 22, preferredSoilTypes: ['sandy loam', 'silt loam', 'loam', 'red sandy loam'] },
};

@Injectable()
export class CropSuitabilityService {
  constructor(private prisma: PrismaService) {}

  async calculateSuitability(soil: SoilProfile, climate: ClimateProfile): Promise<CropSuitabilityResult[]> {
    // 1. Fetch all crops from the database
    const dbCrops = await this.prisma.crops.findMany();
    if (dbCrops.length === 0) return [];

    // 2. Detect the current agricultural season based on the month
    const currentMonth = new Date().getMonth(); // 0-indexed (0: Jan, 4: May, etc.)
    // Kharif: June - Oct (5 to 9)
    // Rabi: Oct - March (9 to 2)
    // Zaid / Perennial: spring/all year (others)
    let currentSeason = 'Kharif';
    if (currentMonth >= 9 || currentMonth <= 2) {
      currentSeason = 'Rabi';
    }

    const results: CropSuitabilityResult[] = [];

    for (const crop of dbCrops) {
      const cleanCropName = crop.name.toLowerCase();
      const thresholds = CROP_THRESHOLDS[cleanCropName] || {
        minRainfall: 600,
        maxRainfall: 1100,
        minTemp: 20,
        maxTemp: 30,
        preferredSoilTypes: ['loam', 'clayey', 'sandy'],
      };

      // --- A. SOIL MATCH (Max 30 points) ---
      let soilScore = 10;
      let soilStatus = 'Moderately Compatible';

      // Check if location soil type matches crop preferred soil types
      const locSoilLower = soil.soil_type.toLowerCase();
      const hasPerfectMatch = thresholds.preferredSoilTypes.some(type => 
        locSoilLower.includes(type) || type.includes(locSoilLower)
      );

      if (hasPerfectMatch) {
        soilScore = 30;
        soilStatus = 'Highly Compatible';
      } else if (locSoilLower.includes('loam') || locSoilLower.includes('black')) {
        soilScore = 20;
        soilStatus = 'Compatible';
      } else {
        soilScore = 12;
        soilStatus = 'Marginally Compatible';
      }

      // --- B. CLIMATE MATCH (Max 30 points) ---
      let climateScore = 10;
      let climateStatus = 'Sub-optimal';
      const locTemp = climate.avg_temperature;

      if (locTemp >= thresholds.minTemp && locTemp <= thresholds.maxTemp) {
        climateScore = 30;
        climateStatus = 'Optimal Temperature';
      } else if (Math.abs(locTemp - thresholds.minTemp) <= 3 || Math.abs(locTemp - thresholds.maxTemp) <= 3) {
        climateScore = 20;
        climateStatus = 'Suitable';
      } else {
        climateScore = 12;
        climateStatus = 'Extreme Temperatures';
      }

      // --- C. RAINFALL MATCH (Max 20 points) ---
      let rainfallScore = 5;
      let rainfallStatus = 'Insufficient / Excessive';
      const locRain = climate.rainfall;

      if (locRain >= thresholds.minRainfall && locRain <= thresholds.maxRainfall) {
        rainfallScore = 20;
        rainfallStatus = 'Optimal Rainfall';
      } else if (locRain >= thresholds.minRainfall - 200 && locRain <= thresholds.maxRainfall + 200) {
        // Marginal zone
        rainfallScore = 14;
        rainfallStatus = 'Sub-optimal Rainfall';
      } else {
        rainfallScore = 8;
        rainfallStatus = 'Drought / Waterlogging Risk';
      }

      // --- D. SEASON MATCH (Max 20 points) ---
      let seasonScore = 5;
      let seasonStatus = 'Off-season';
      const cropSeasonLower = (crop.season || '').toLowerCase();

      if (cropSeasonLower.includes('perennial') || cropSeasonLower.includes('all year')) {
        seasonScore = 20;
        seasonStatus = 'Suitable (Perennial)';
      } else if (cropSeasonLower.includes(currentSeason.toLowerCase())) {
        seasonScore = 20;
        seasonStatus = 'Perfect Planting Season';
      } else if (cropSeasonLower.includes('kharif') || cropSeasonLower.includes('rabi')) {
        // Partially matching
        seasonScore = 10;
        seasonStatus = 'Secondary Planting Window';
      }

      // Calculate total score
      const totalScore = soilScore + climateScore + rainfallScore + seasonScore;

      results.push({
        cropId: crop.id,
        cropName: crop.name,
        score: totalScore,
        soilMatch: Math.round((soilScore / 30) * 100),
        climateMatch: Math.round((climateScore / 30) * 100),
        rainfallMatch: Math.round((rainfallScore / 20) * 100),
        seasonMatch: Math.round((seasonScore / 20) * 100),
        soilStatus,
        climateStatus,
        rainfallStatus,
        seasonStatus,
      });
    }

    // Return descending list sorted by compatibility score
    return results.sort((a, b) => b.score - a.score);
  }
}
