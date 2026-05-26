import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface LocationResponse {
  id?: number;
  latitude: number;
  longitude: number;
  village: string;
  district: string;
  state: string;
}

export const DISTRICT_CENTERS: { [key: string]: { lat: number; lng: number; district: string; state: string; village: string } } = {
  kolhapur: { lat: 16.7050, lng: 74.2433, district: 'Kolhapur', state: 'Maharashtra', village: 'Shirol' },
  sangli: { lat: 16.8524, lng: 74.5815, district: 'Sangli', state: 'Maharashtra', village: 'Miraj' },
  pune: { lat: 18.5204, lng: 73.8567, district: 'Pune', state: 'Maharashtra', village: 'Haveli' },
  nagpur: { lat: 21.1458, lng: 79.0882, district: 'Nagpur', state: 'Maharashtra', village: 'Kamptee' },
  nashik: { lat: 19.9975, lng: 73.7898, district: 'Nashik', state: 'Maharashtra', village: 'Niphad' },
  satara: { lat: 17.6805, lng: 73.9918, district: 'Satara', state: 'Maharashtra', village: 'Karad' },
};

@Injectable()
export class GeoLocationService {
  constructor(private prisma: PrismaService) {}

  // Resolves lat/lng to nearest DB location, or maps manual entries
  async resolveLocation(lat?: number, lng?: number, district?: string, village?: string, state?: string): Promise<LocationResponse> {
    // 1. If lat/lng are provided, find the closest geo_location in DB (threshold of 0.5 degrees, ~50km)
    if (lat !== undefined && lng !== undefined) {
      const closestLoc = await this.findClosestInDB(lat, lng);
      if (closestLoc) {
        return {
          id: closestLoc.id,
          latitude: closestLoc.latitude,
          longitude: closestLoc.longitude,
          village: closestLoc.village || 'Unknown Village',
          district: closestLoc.district || 'Unknown District',
          state: closestLoc.state || 'Maharashtra',
        };
      }

      // If no exact match, reverse geocode to closest predefined district center
      const nearestPredefined = this.findNearestPredefined(lat, lng);
      
      // Save it to the DB as a new location to build local intelligence!
      const newLoc = await this.prisma.geo_locations.create({
        data: {
          latitude: lat,
          longitude: lng,
          district: nearestPredefined.district,
          state: nearestPredefined.state,
          village: village || nearestPredefined.village,
        },
      });

      return {
        id: newLoc.id,
        latitude: newLoc.latitude,
        longitude: newLoc.longitude,
        village: newLoc.village || '',
        district: newLoc.district || '',
        state: newLoc.state || '',
      };
    }

    // 2. If no lat/lng, but district is provided, check manual mapping
    const cleanDistrict = (district || 'kolhapur').trim().toLowerCase();
    const predefined = DISTRICT_CENTERS[cleanDistrict] || DISTRICT_CENTERS['kolhapur'];

    // Check if we already have a record for this predefined center in the DB
    let dbLoc = await this.prisma.geo_locations.findFirst({
      where: {
        district: { equals: predefined.district, mode: 'insensitive' },
      },
    });

    if (!dbLoc) {
      dbLoc = await this.prisma.geo_locations.create({
        data: {
          latitude: predefined.lat,
          longitude: predefined.lng,
          district: predefined.district,
          state: predefined.state,
          village: village || predefined.village,
        },
      });
    }

    return {
      id: dbLoc.id,
      latitude: dbLoc.latitude,
      longitude: dbLoc.longitude,
      village: dbLoc.village || predefined.village,
      district: dbLoc.district || predefined.district,
      state: dbLoc.state || predefined.state,
    };
  }

  // Find nearest pre-configured region based on Euclidean distance
  private findNearestPredefined(lat: number, lng: number) {
    let minDistance = Infinity;
    let closestKey = 'kolhapur';

    for (const key of Object.keys(DISTRICT_CENTERS)) {
      const center = DISTRICT_CENTERS[key];
      const distance = Math.sqrt(Math.pow(lat - center.lat, 2) + Math.pow(lng - center.lng, 2));
      if (distance < minDistance) {
        minDistance = distance;
        closestKey = key;
      }
    }

    return DISTRICT_CENTERS[closestKey];
  }

  // Find the physically closest row in DB using direct math
  private async findClosestInDB(lat: number, lng: number) {
    // Load all locations (normally cached or indexed, since table size is small in prototypes)
    const locations = await this.prisma.geo_locations.findMany();
    if (locations.length === 0) return null;

    let closest = null;
    let minDistance = 0.5; // max threshold of ~50km to reuse a profile

    for (const loc of locations) {
      const dist = Math.sqrt(Math.pow(lat - loc.latitude, 2) + Math.pow(lng - loc.longitude, 2));
      if (dist < minDistance) {
        minDistance = dist;
        closest = loc;
      }
    }

    return closest;
  }
}
