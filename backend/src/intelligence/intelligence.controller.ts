import { Controller, Get, Query, Post, Param, ParseIntPipe } from '@nestjs/common';
import { IntelligenceService } from './intelligence.service';

@Controller('api/intelligence')
export class IntelligenceController {
  constructor(private readonly intelligenceService: IntelligenceService) {}

  // ─── Existing Routes (Preserved) ─────────────────────────────────────────

  @Get('business')
  async getBusinessDashboard() {
    return this.intelligenceService.getBusinessIntelligence();
  }

  @Get('regional')
  async getRegionalInsight(@Query('region') region: string) {
    return this.intelligenceService.getRegionalInsight(region);
  }

  @Post('trigger') // Manual trigger for testing / admin use
  async triggerAggregation() {
    await this.intelligenceService.aggregateHyperlocalData();
    return { status: 'Aggregation started' };
  }

  // ─── New Routes ───────────────────────────────────────────────────────────

  /** Personalized daily advisory feed for a farmer */
  @Get('feed/:userId')
  async getPersonalizedFeed(@Param('userId', ParseIntPipe) userId: number) {
    const feed = await this.intelligenceService.generatePersonalizedFeed(userId);
    return { success: true, data: feed };
  }

  /** Predictive disease + seasonal alerts for a district */
  @Get('alerts/:district')
  async getPredictiveAlerts(@Param('district') district: string) {
    const alerts = await this.intelligenceService.getPredictiveAlerts(district);
    return { success: true, data: alerts };
  }

  /** Business opportunity map — district demand vs dealer coverage */
  @Get('opportunity-map')
  async getOpportunityMap() {
    const map = await this.intelligenceService.getBusinessOpportunityMap();
    return { success: true, data: map };
  }
}
