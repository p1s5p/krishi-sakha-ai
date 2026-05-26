import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { SetMetadata } from '@nestjs/common';

const Roles = (...roles: string[]) => SetMetadata('roles', roles);

@Controller('api/settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  // @UseGuards(AuthGuard('jwt'), RolesGuard)
  // @Roles('admin')
  findAll() {
    return this.settingsService.findAll();
  }

  @Post()
  // @UseGuards(AuthGuard('jwt'), RolesGuard)
  // @Roles('admin')
  update(@Body() settings: { key: string; value: string }[]) {
    return this.settingsService.updateMany(settings);
  }
}
