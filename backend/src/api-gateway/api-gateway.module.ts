import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiAuthMiddleware } from './middleware/api-auth.middleware';
import { AdvisoryModule } from '../advisory/advisory.module';
import { WeatherModule } from '../weather/weather.module';
import { CropsModule } from '../crops/crops.module';
import { IntelligenceModule } from '../intelligence/intelligence.module';
import { DealersModule } from '../dealers/dealers.module';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [
    AdvisoryModule,
    WeatherModule,
    CropsModule,
    IntelligenceModule,
    DealersModule,
    ProductsModule,
  ],
  providers: [ApiGatewayService],
  controllers: [ApiGatewayController],
  exports: [ApiGatewayService],
})
export class ApiGatewayModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ApiAuthMiddleware)
      .forRoutes({ path: 'api/v1/*', method: RequestMethod.ALL });
  }
}
