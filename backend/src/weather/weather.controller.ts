import { Controller, Get, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('api/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('insights')
  async getWeatherInsights(
    @Query('location') location: string,
    @Query('cropName') cropName?: string,
  ) {
    if (!location) return { error: "Location is required" };
    return this.weatherService.getWeatherIntelligence(location, cropName);
  }
}
