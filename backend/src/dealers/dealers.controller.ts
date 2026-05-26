import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { DealersService } from './dealers.service';

@Controller('api/dealers')
export class DealersController {
  constructor(private readonly dealersService: DealersService) {}

  @Get('nearby')
  findNearby(
    @Query('lat') lat?: string, 
    @Query('lng') lng?: string, 
    @Query('radius') radius?: string,
    @Query('district') district?: string,
    @Query('limit') limit?: string,
  ) {
    return this.dealersService.findNearby(
      lat ? +lat : undefined, 
      lng ? +lng : undefined, 
      radius ? +radius : 10,
      district,
      limit ? +limit : 5
    );
  }

  @Post(':id/contact')
  contactDealer(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { farmer_name?: string; farmer_phone?: string; farmer_district?: string; crop_interest?: string }
  ) {
    return this.dealersService.contactDealer(id, body);
  }

  @Get()
  findAll() {
    return this.dealersService.findAll();
  }

  @Post()
  create(@Body() data: any) {
    return this.dealersService.create(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.dealersService.update(+id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.dealersService.remove(+id);
  }
}
