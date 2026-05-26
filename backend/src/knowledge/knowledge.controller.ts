import { Controller, Get, Post, Body, Delete, Param, UseInterceptors, UploadedFile } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('api/knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Get()
  findAll() {
    return this.knowledgeService.getAllChunks();
  }

  @Post()
  async add(@Body() data: { topic: string; content: string; url?: string }) {
    if (data.url) {
      return this.knowledgeService.saveUrlKnowledge(data.topic, data.content, data.url);
    }
    // Fallback for manual topic/content
    return this.knowledgeService.saveUrlKnowledge(data.topic, data.content, 'manual_input');
  }

  @Post('url')
  addUrl(@Body() data: { topic: string, content: string, url: string }) {
    return this.knowledgeService.saveUrlKnowledge(data.topic, data.content, data.url);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Body('topic') topic?: string) {
    return this.knowledgeService.processPdfUpload(file, topic);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.knowledgeService.remove(+id);
  }
}
