import { Module } from '@nestjs/common';
import { AdvisoryController } from './advisory.controller';
import { AdvisoryService } from './advisory.service';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { RecommendationService } from '../products/recommendation/recommendation.service';
import { SoilClimateModule } from '../soil-climate/soil-climate.module';

@Module({
  imports: [SoilClimateModule],
  controllers: [AdvisoryController],
  providers: [AdvisoryService, PrismaService, GeminiService, RecommendationService],
  exports: [AdvisoryService],
})
export class AdvisoryModule {}
