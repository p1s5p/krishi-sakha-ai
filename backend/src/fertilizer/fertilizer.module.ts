import { Module } from '@nestjs/common';
import { FertilizerService } from './fertilizer.service';
import { FertilizerController } from './fertilizer.controller';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Module({
  providers: [FertilizerService, PrismaService, GeminiService],
  controllers: [FertilizerController]
})
export class FertilizerModule {}
