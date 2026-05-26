import { Module } from '@nestjs/common';
import { DiseasePestService } from './disease-pest.service';
import { DiseasePestController } from './disease-pest.controller';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Module({
  providers: [DiseasePestService, PrismaService, GeminiService],
  controllers: [DiseasePestController]
})
export class DiseasePestModule {}
