import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AdvisoryModule } from './advisory/advisory.module';
import { DiseasePestModule } from './disease-pest/disease-pest.module';
import { FertilizerModule } from './fertilizer/fertilizer.module';
import { MarketModule } from './market/market.module';
import { WeatherModule } from './weather/weather.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { CropsModule } from './crops/crops.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { SettingsModule } from './settings/settings.module';
import { ProductsModule } from './products/products.module';
import { ChatModule } from './chat/chat.module';
import { VoiceModule } from './voice/voice.module';
import { DealersModule } from './dealers/dealers.module';
import { LearningModule } from './learning/learning.module';
import { IntelligenceModule } from './intelligence/intelligence.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { PrismaModule } from './prisma/prisma.module';
import { GeminiModule } from './gemini/gemini.module';
import { ProfileModule } from './profile/profile.module';
import { CommonModule } from './common/common.module';
import { HealthModule } from './health/health.module';
import { SoilClimateModule } from './soil-climate/soil-climate.module';
import { BusinessModule } from './business/business.module';
import { ApiGatewayModule } from './api-gateway/api-gateway.module';
import { BusinessProfileModule } from './business/profile/profile.module';

@Module({
  imports: [
    CommonModule,
    HealthModule,
    ScheduleModule.forRoot(),
    PrismaModule,
    GeminiModule,
    AdvisoryModule, 
    DiseasePestModule, 
    FertilizerModule, 
    MarketModule, 
    WeatherModule, 
    NotificationsModule, 
    AdminModule, 
    AuthModule, 
    CropsModule, 
    KnowledgeModule, 
    SettingsModule, 
    ProductsModule, 
    ChatModule, 
    VoiceModule, 
    DealersModule, 
    LearningModule, 
    IntelligenceModule,
    WhatsappModule,
    ProfileModule,
    SoilClimateModule,
    BusinessModule,
    BusinessProfileModule,
    ApiGatewayModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
