import { Injectable } from '@nestjs/common';
import { ChatBrainService } from '../chat/chat-brain/chat-brain.service';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import axios from 'axios';

@Injectable()
export class WhatsappService {
  private readonly token = process.env.WHATSAPP_API_TOKEN;
  private readonly version = 'v17.0';

  constructor(
    private readonly chatBrainService: ChatBrainService,
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiService,
  ) {}

  async processMessage(messageBody: string, userPhone: string, phoneNumberId: string) {
    const user = await this.getOrCreateUser(userPhone);
    
    // 1. Detect and update language
    const detectedLang = await this.gemini.detectLanguage(messageBody);
    if (detectedLang !== user.language) {
      await this.prisma.users.update({
        where: { id: user.id },
        data: { language: detectedLang }
      });
    }

    const response = await this.chatBrainService.processMessage(user.id, messageBody);
    const replyText = this.formatWhatsAppResponse(response, user.name || 'Farmer');
    await this.sendMessage(userPhone, replyText, phoneNumberId);
  }

  async processImageMessage(caption: string, userPhone: string, phoneNumberId: string, mediaId: string, mimeType: string) {
    const user = await this.getOrCreateUser(userPhone);
    
    // Detect language from caption
    const detectedLang = await this.gemini.detectLanguage(caption);
    if (detectedLang !== user.language) {
      await this.prisma.users.update({
        where: { id: user.id },
        data: { language: detectedLang }
      });
    }

    // Fetch media from WhatsApp
    const imageBuffer = await this.downloadMedia(mediaId);
    
    const response = await this.chatBrainService.processMessage(user.id, caption, { 
      buffer: imageBuffer, 
      mimeType: mimeType 
    });

    const replyText = this.formatWhatsAppResponse(response, user.name || 'Farmer');
    await this.sendMessage(userPhone, replyText, phoneNumberId);
  }

  private async getOrCreateUser(phone: string) {
    let user = await this.prisma.users.findUnique({
      where: { phone_number: phone },
    });

    if (!user) {
      user = await this.prisma.users.create({
        data: {
          phone_number: phone,
          name: 'Farmer (WA)',
          location: 'Maharashtra',
          language: 'Marathi',
        },
      });
    }
    return user;
  }

  private async downloadMedia(mediaId: string): Promise<Buffer> {
    // 1. Get media URL
    const urlRes = await axios.get(`https://graph.facebook.com/${this.version}/${mediaId}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    
    const mediaUrl = urlRes.data.url;

    // 2. Download media
    const mediaRes = await axios.get(mediaUrl, {
      headers: { Authorization: `Bearer ${this.token}` },
      responseType: 'arraybuffer',
    });

    return Buffer.from(mediaRes.data);
  }

  private formatWhatsAppResponse(data: any, userName: string): string {
    let message = `नमस्ते ${userName}! 👋\n\n${data.text}\n`;

    if (data.recommendations?.length > 0) {
      message += `\n💡 *Recommended for you:*\n`;
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      data.recommendations.forEach((rec: any) => {
        message += `• ${rec.name} 🔍 [View](${frontendUrl}/products/${rec.id})\n`;
      });
    }

    if (data.nearbyDealers?.length > 0) {
      message += `\n📍 *Available near you:*\n`;
      data.nearbyDealers.forEach((dealer: any) => {
        message += `• ${dealer.name} 📞 ${dealer.phone}\n`;
      });
    }

    message += `\n---\n_Powered by Krishi Sakha AI_`;
    return message;
  }

  async sendMessage(to: string, message: string, phoneNumberId: string) {
    const url = `https://graph.facebook.com/${this.version}/${phoneNumberId}/messages`;

    try {
      await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          to: to,
          text: { body: message },
        },
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
        },
      );
    } catch (error) {
      console.error('Failed to send WhatsApp message', error.response?.data || error.message);
    }
  }
}
