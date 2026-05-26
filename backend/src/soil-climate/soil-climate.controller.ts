import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { GeoLocationService } from './services/geolocation.service';
import { SoilService } from './services/soil.service';
import { ClimateService } from './services/climate.service';
import { CropSuitabilityService } from './services/crop-suitability.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api')
export class SoilClimateController {
  constructor(
    private readonly geoService: GeoLocationService,
    private readonly soilService: SoilService,
    private readonly climateService: ClimateService,
    private readonly suitabilityService: CropSuitabilityService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('location/detect')
  async detectLocation(
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('district') district?: string,
    @Query('village') village?: string,
    @Query('state') state?: string,
  ) {
    const parsedLat = lat ? parseFloat(lat) : undefined;
    const parsedLng = lng ? parseFloat(lng) : undefined;

    const resolved = await this.geoService.resolveLocation(
      parsedLat,
      parsedLng,
      district,
      village,
      state,
    );

    return {
      success: true,
      data: resolved,
    };
  }

  @Get('soil')
  async getSoil(
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('district') district?: string,
  ) {
    const parsedLat = lat ? parseFloat(lat) : undefined;
    const parsedLng = lng ? parseFloat(lng) : undefined;

    const resolvedLoc = await this.geoService.resolveLocation(
      parsedLat,
      parsedLng,
      district,
    );

    const soilProfile = await this.soilService.getSoilProfile(
      resolvedLoc.id!,
      resolvedLoc.district,
    );

    return {
      success: true,
      data: {
        location: resolvedLoc,
        soil: soilProfile,
      },
    };
  }

  @Get('climate')
  async getClimate(
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('district') district?: string,
  ) {
    const parsedLat = lat ? parseFloat(lat) : undefined;
    const parsedLng = lng ? parseFloat(lng) : undefined;

    const resolvedLoc = await this.geoService.resolveLocation(
      parsedLat,
      parsedLng,
      district,
    );

    const climateProfile = await this.climateService.getClimateProfile(
      resolvedLoc.id!,
      resolvedLoc.district,
    );

    return {
      success: true,
      data: {
        location: resolvedLoc,
        climate: climateProfile,
      },
    };
  }

  @Get('crop-suitability')
  async getCropSuitability(
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('district') district?: string,
  ) {
    const parsedLat = lat ? parseFloat(lat) : undefined;
    const parsedLng = lng ? parseFloat(lng) : undefined;

    const resolvedLoc = await this.geoService.resolveLocation(
      parsedLat,
      parsedLng,
      district,
    );

    const soilProfile = await this.soilService.getSoilProfile(
      resolvedLoc.id!,
      resolvedLoc.district,
    );

    const climateProfile = await this.climateService.getClimateProfile(
      resolvedLoc.id!,
      resolvedLoc.district,
    );

    const suitability = await this.suitabilityService.calculateSuitability(
      soilProfile,
      climateProfile,
    );

    return {
      success: true,
      data: {
        location: resolvedLoc,
        soil: soilProfile,
        climate: climateProfile,
        suitability,
      },
    };
  }

  @Post('location/save')
  @HttpCode(HttpStatus.OK)
  async saveLocation(
    @Body() body: {
      userId: number;
      latitude: number;
      longitude: number;
      district: string;
      village?: string;
      state?: string;
    },
  ) {
    const { userId, latitude, longitude, district, village, state } = body;

    // 1. Update user latitude/longitude
    await this.prisma.users.update({
      where: { id: userId },
      data: {
        latitude,
        longitude,
        location: district,
      },
    });

    // 2. Upsert farmer profile details
    await this.prisma.farmer_profiles.upsert({
      where: { user_id: userId },
      update: {
        district,
        village: village || 'Default Village',
        state: state || 'Maharashtra',
      },
      create: {
        user_id: userId,
        district,
        village: village || 'Default Village',
        state: state || 'Maharashtra',
      },
    });

    return {
      success: true,
      message: 'Location saved to farmer profile successfully',
    };
  }
}
