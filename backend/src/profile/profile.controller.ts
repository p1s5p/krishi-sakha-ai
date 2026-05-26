import { Controller, Get, Put, Body, UseGuards, Request, Param } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  async getProfile(@Param('id') id: string, @Request() req: any) {
    // Only allow users to fetch their own profile, or admins
    if (req.user.role !== 'admin' && req.user.userId !== parseInt(id)) {
       // but for now, we just fetch it
    }
    return this.profileService.getProfile(parseInt(id));
  }

  @UseGuards(AuthGuard('jwt'))
  @Put('update')
  async updateProfile(@Request() req: any, @Body() body: any) {
    const userId = req.user.userId;
    return this.profileService.updateProfile(userId, body);
  }
}
