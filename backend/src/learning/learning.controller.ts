import { Controller, Post, Body, Get } from '@nestjs/common';
import { LearningService } from './learning.service';

@Controller('api/learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Post('click')
  async logClick(@Body() data: { userId: number; productId: number; position: number }) {
    return this.learningService.logProductInteraction(data.userId, data.productId, data.position, true);
  }

  @Post('outcome')
  async logOutcome(@Body() data: { userId: number; productId: number; leadGenerated: boolean }) {
    return this.learningService.logOutcome(data.userId, data.productId, data.leadGenerated);
  }

  @Get('analytics')
  async getAnalytics() {
    return this.learningService.getAnalytics();
  }
}
