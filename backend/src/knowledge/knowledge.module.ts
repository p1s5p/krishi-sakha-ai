import { Module } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service';
import { KnowledgeController } from './knowledge.controller';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Module({
  providers: [KnowledgeService, PrismaService, GeminiService],
  controllers: [KnowledgeController]
})
export class KnowledgeModule {}
