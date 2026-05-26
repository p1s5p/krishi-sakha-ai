import { Controller, Get, Post, Body, Param, Query, Patch, Delete, UseGuards } from '@nestjs/common';
import { DiseasePestService } from './disease-pest.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { SetMetadata } from '@nestjs/common';

const Roles = (...roles: string[]) => SetMetadata('roles', roles);

@Controller('api/disease-pest')
export class DiseasePestController {
  constructor(private readonly diseasePestService: DiseasePestService) {}

  @Get()
  async getAll() {
    return this.diseasePestService.findAll();
  }

  @Get('diagnose')
  async diagnose(@Query('cropName') cropName: string, @Query('symptoms') symptoms: string) {
    return this.diseasePestService.diagnose(cropName, symptoms);
  }

  @Get('crop/:cropId')
  async getByCrop(@Param('cropId') cropId: string) {
    return this.diseasePestService.getDiseasesByCrop(parseInt(cropId, 10));
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async addDisease(@Body() data: any) {
    return this.diseasePestService.addDisease(data);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.diseasePestService.update(+id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async remove(@Param('id') id: string) {
    return this.diseasePestService.remove(+id);
  }
}
