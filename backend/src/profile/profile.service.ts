import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    const profile = await this.prisma.farmer_profiles.findUnique({
      where: { user_id: userId },
      include: { users: true }
    });

    if (!profile) {
       // Return user info at least
       const user = await this.prisma.users.findUnique({ where: { id: userId } });
       return {
         name: user?.name,
         email: user?.email,
         mobile: user?.phone_number,
         language: user?.language
       };
    }

    return {
      name: profile.users.name,
      email: profile.users.email,
      mobile: profile.users.phone_number,
      landSize: profile.land_size,
      soilType: profile.soil_type,
      irrigationType: profile.irrigation_type,
      language: profile.preferred_language,
      village: profile.village,
      district: profile.district,
      state: profile.state,
      currentCrops: profile.current_crops,
      farmingType: profile.farming_type,
      // mapping JSON back
      ...(profile.notification_preferences ? (profile.notification_preferences as any) : {})
    };
  }

  async updateProfile(userId: number, data: any) {
    // Update user table
    await this.prisma.users.update({
      where: { id: userId },
      data: {
        name: data.name,
        phone_number: data.mobile,
      }
    });

    const notifPrefs = {
       weatherAlerts: data.weatherAlerts,
       pestWarnings: data.pestWarnings,
       marketAlerts: data.marketAlerts
    };

    // Upsert farmer_profiles
    const profile = await this.prisma.farmer_profiles.upsert({
      where: { user_id: userId },
      update: {
        land_size: data.landSize,
        soil_type: data.soilType,
        irrigation_type: data.irrigationType,
        preferred_language: data.language,
        village: data.village,
        district: data.district,
        state: data.state,
        farming_type: data.farmingType,
        current_crops: data.currentCrops,
        notification_preferences: notifPrefs
      },
      create: {
        user_id: userId,
        land_size: data.landSize,
        soil_type: data.soilType,
        irrigation_type: data.irrigationType,
        preferred_language: data.language,
        village: data.village,
        district: data.district,
        state: data.state,
        farming_type: data.farmingType,
        current_crops: data.currentCrops,
        notification_preferences: notifPrefs
      }
    });

    return profile;
  }
}
