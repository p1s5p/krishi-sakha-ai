import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { FertilizerService } from './fertilizer.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { SetMetadata } from '@nestjs/common';

const Roles = (...roles: string[]) => SetMetadata('roles', roles);

@Controller('api/fertilizer')
export class FertilizerController {
  constructor(private readonly fertilizerService: FertilizerService) {}

  @Get('recommend')
  async recommend(
    @Query('cropName') cropName: string,
    @Query('soilType') soilType: string,
    @Query('phase') phase: string
  ) {
    return this.fertilizerService.getRecommendation(cropName, soilType, phase);
  }

  @Get()
  async getAll() {
    return this.fertilizerService.getAllFertilizers();
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async create(@Body() data: any) {
    return this.fertilizerService.create(data);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.fertilizerService.update(+id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async remove(@Param('id') id: string) {
    return this.fertilizerService.remove(+id);
  }
}
