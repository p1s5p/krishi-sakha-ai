import { Module } from '@nestjs/common';
import { IntelligenceService } from './intelligence.service';
import { IntelligenceController } from './intelligence.controller';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Module({
  controllers: [IntelligenceController],
  providers: [IntelligenceService, PrismaService, GeminiService],
  exports: [IntelligenceService]
})
export class IntelligenceModule {}
