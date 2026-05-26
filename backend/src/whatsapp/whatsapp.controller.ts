import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus, ForbiddenException } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';

@Controller('api/whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    if (mode === 'subscribe' && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
      return challenge;
    }
    throw new ForbiddenException('Invalid verify token');
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleIncomingMessage(@Body() body: any) {
    console.log('📥 Received WhatsApp Webhook Payload:', JSON.stringify(body, null, 2));
    
    if (body.object) {
      if (
        body.entry && 
        body.entry[0].changes && 
        body.entry[0].changes[0].value.messages && 
        body.entry[0].changes[0].value.messages[0]
      ) {
        const message = body.entry[0].changes[0].value.messages[0];
        const metadata = body.entry[0].changes[0].value.metadata;
        const phoneNumberId = metadata.phone_number_id;
        const from = message.from;
        
        if (message.type === 'text') {
            await this.whatsappService.processMessage(message.text.body, from, phoneNumberId);
        } else if (message.type === 'image') {
            const mediaId = message.image.id;
            const mimeType = message.image.mime_type;
            const caption = message.image.caption || "Analyze this crop image";
            await this.whatsappService.processImageMessage(caption, from, phoneNumberId, mediaId, mimeType);
        }
      }
      return 'EVENT_RECEIVED';
    }
    return HttpStatus.NOT_FOUND;
  }
}
