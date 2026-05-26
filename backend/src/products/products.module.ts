import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { RecommendationService } from './recommendation/recommendation.service';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { BusinessModule } from '../business/business.module';

@Module({
  imports: [BusinessModule],
  controllers: [ProductsController],
  providers: [ProductsService, RecommendationService, PrismaService, GeminiService],
  exports: [RecommendationService],
})
export class ProductsModule {}
