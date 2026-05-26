import { Injectable } from '@nestjs/common';
import { ChatBrainService } from './chat-brain/chat-brain.service';

@Injectable()
export class ChatService {
  constructor(private brain: ChatBrainService) {}

  async handleUserMessage(userId: number, message: string, image?: { buffer: Buffer, mimeType: string }) {
    return this.brain.processMessage(userId, message, image);
  }
}
