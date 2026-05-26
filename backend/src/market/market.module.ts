import { Module } from '@nestjs/common';
import { MarketService } from './market.service';
import { MarketController } from './market.controller';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Module({
  providers: [MarketService, PrismaService, GeminiService],
  controllers: [MarketController]
})
export class MarketModule {}
