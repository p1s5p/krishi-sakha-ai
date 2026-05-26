import { Controller, Post, Body } from '@nestjs/common';
import { AdvisoryService } from './advisory.service';

@Controller('api/advisory')
export class AdvisoryController {
  constructor(private readonly advisoryService: AdvisoryService) {}

  @Post('crop')
  async getCropAdvisory(@Body() body: { location: string; season: string; soilType: string; language?: string }) {
    return this.advisoryService.getCropAdvisory(
      body.location,
      body.season,
      body.soilType,
      body.language
    );
  }
}
