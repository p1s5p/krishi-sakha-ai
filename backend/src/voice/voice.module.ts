import { Module } from '@nestjs/common';
import { VoiceService } from './voice.service';
import { VoiceController } from './voice.controller';
import { ChatService } from '../chat/chat.service';
import { ChatBrainService } from '../chat/chat-brain/chat-brain.service';
import { WeatherService } from '../weather/weather.service';
import { MarketService } from '../market/market.service';
import { RecommendationService } from '../products/recommendation/recommendation.service';
import { DealersModule } from '../dealers/dealers.module';
import { LearningService } from '../learning/learning.service';
import { IntelligenceService } from '../intelligence/intelligence.service';

@Module({
  imports: [DealersModule],
  controllers: [VoiceController],
  providers: [
    VoiceService, 
    ChatService, 
    ChatBrainService, 
    WeatherService, 
    MarketService, 
    RecommendationService,
    LearningService,
    IntelligenceService
  ],
})
export class VoiceModule {}
