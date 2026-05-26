import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFile, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from './products.service';
import { RecommendationService } from './recommendation/recommendation.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { SetMetadata } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

const Roles = (...roles: string[]) => SetMetadata('roles', roles);

@Controller('api/products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly recommendationService: RecommendationService
  ) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get('recommendations')
  getRecommendations(
    @Query('query') query?: string,
    @Query('cropId') cropId?: string,
    @Query('diseaseId') diseaseId?: string
  ) {
    return this.recommendationService.getRecommendations(query, cropId ? +cropId : undefined, diseaseId ? +diseaseId : undefined);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @Post(':id/click')
  clickProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { farmer_name?: string; farmer_phone?: string; farmer_district?: string; crop_interest?: string }
  ) {
    return this.productsService.clickProduct(id, body);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  create(@Body() data: any) {
    return this.productsService.create(data);
  }

  @Post('bulk')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @UseInterceptors(FileInterceptor('file'))
  bulkUpload(@UploadedFile() file: Express.Multer.File) {
    return this.productsService.bulkCreate(file);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  update(@Param('id') id: string, @Body() data: any) {
    return this.productsService.update(+id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }
}
