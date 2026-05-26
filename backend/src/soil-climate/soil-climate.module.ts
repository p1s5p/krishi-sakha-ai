import { Module } from '@nestjs/common';
import { SoilClimateController } from './soil-climate.controller';
import { GeoLocationService } from './services/geolocation.service';
import { SoilService } from './services/soil.service';
import { ClimateService } from './services/climate.service';
import { CropSuitabilityService } from './services/crop-suitability.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [SoilClimateController],
  providers: [
    PrismaService,
    GeoLocationService,
    SoilService,
    ClimateService,
    CropSuitabilityService,
  ],
  exports: [
    GeoLocationService,
    SoilService,
    ClimateService,
    CropSuitabilityService,
  ],
})
export class SoilClimateModule {}
