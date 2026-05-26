import { Controller, Get, Query } from '@nestjs/common';
import { MarketService } from './market.service';

@Controller('api/market')
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Get('insights')
  async getInsights(
    @Query('cropName') cropName: string,
    @Query('location') location: string,
  ) {
    return this.marketService.getMarketInsights(cropName, location);
  }

  /** Ticker endpoint for the OS Home dashboard — returns top crop prices for a district */
  @Get('ticker')
  async getTicker(@Query('district') district: string) {
    const crops = ['Sugarcane', 'Cotton', 'Wheat', 'Soybean', 'Onion'];
    const results = await Promise.allSettled(
      crops.map(crop => this.marketService.getLivePrices(district ?? 'Kolhapur', crop)),
    );
    const ticker: string[] = [];
    results.forEach((r, i) => {
      if (r.status === 'fulfilled' && (r.value as any[])?.length > 0) {
        const first = (r.value as any[])[0];
        const price = first.modal_price ?? first.max_price;
        if (price) ticker.push(`📊 ${crops[i]}: ₹${price}/qtl @ ${first.market ?? district}`);
      }
    });
    return { success: true, data: ticker };
  }
}
