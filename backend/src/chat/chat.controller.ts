import { Controller, Post, Body, Get, Query, Req, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ChatService } from './chat.service';

@Controller('api/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('message')
  @UseInterceptors(FileInterceptor('image'))
  async sendMessage(
    @Body() data: { userId: string; message: string },
    @UploadedFile() file?: Express.Multer.File
  ) {
    return this.chatService.handleUserMessage(
      data.userId ? +data.userId : 1, 
      data.message, 
      file ? { buffer: file.buffer, mimeType: file.mimetype } : undefined
    );
  }

  // WhatsApp Webhook (Meta)
  @Get('webhook')
  verifyWebhook(@Query('hub.mode') mode: string, @Query('hub.verify_token') token: string, @Query('hub.challenge') challenge: string) {
    if (mode === 'subscribe' && token === 'krishi-sakha-token-123') {
      return challenge;
    }
    return 'Verification Failed';
  }

  @Post('webhook')
  async handleWhatsApp(@Body() body: any) {
    // Basic extraction logic for WhatsApp Cloud API
    try {
      const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
      if (message) {
        const phone = message.from;
        const text = message.text?.body;
        // In real app, look up user by phone, then handle message
        console.log(`WhatsApp from ${phone}: ${text}`);
        // await this.chatService.handleUserMessage(user.id, text);
        // Then send back via Meta API
      }
    } catch (e) { console.error(e); }
    return { status: 'received' };
  }
}
