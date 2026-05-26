import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('alerts')
  async getAlerts(
    @Query('location') location: string,
    @Query('cropName') cropName: string,
  ) {
    const alerts = await this.notificationsService.generateAlerts(location, cropName);
    return { alerts };
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('register-token')
  async registerToken(@Request() req: any, @Body('fcm_token') token: string) {
    const userId = req.user.userId;
    const result = await this.notificationsService.saveFcmToken(userId, token);
    return result;
  }

  @Post('send')
  async sendNotification(
    @Body() payload: { phone?: string, userId?: number, message: string, channel: string }
  ) {
    if (payload.channel?.toLowerCase() === 'push') {
      return this.notificationsService.sendPushNotification(payload.userId, payload.message);
    }
    return this.notificationsService.sendMockNotification(
      payload.phone || 'unknown',
      payload.message,
      payload.channel || 'SMS'
    );
  }
}
