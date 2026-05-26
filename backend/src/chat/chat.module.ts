import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { ChatBrainService } from './chat-brain/chat-brain.service';
import { GeminiService } from '../gemini/gemini.service';
import { WeatherService } from '../weather/weather.service';
import { MarketService } from '../market/market.service';
import { RecommendationService } from '../products/recommendation/recommendation.service';
import { PrismaService } from '../prisma/prisma.service';
import { DealersModule } from '../dealers/dealers.module';
import { LearningService } from '../learning/learning.service';
import { IntelligenceService } from '../intelligence/intelligence.service';

@Module({
  imports: [DealersModule],
  controllers: [ChatController],
  providers: [
    ChatService, 
    ChatBrainService, 
    GeminiService, 
    WeatherService, 
    MarketService, 
    RecommendationService, 
    PrismaService,
    LearningService,
    IntelligenceService,
  ],
  exports: [ChatService, ChatBrainService, GeminiService],
})
export class ChatModule {}
