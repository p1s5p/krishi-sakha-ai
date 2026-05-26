import { Controller, Post, UseInterceptors, UploadedFile, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VoiceService } from './voice.service';

@Controller('api/voice')
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  @Post('process')
  @UseInterceptors(FileInterceptor('audio'))
  async processVoice(
    @UploadedFile() file: Express.Multer.File,
    @Body('userId') userId: string
  ) {
    return this.voiceService.processVoiceInput(file.buffer, userId ? +userId : 1);
  }

  @Post('tts')
  async textToSpeech(@Body('text') text: string) {
    const audio = await this.voiceService.generateSpeech(text);
    return { audio };
  }
}
