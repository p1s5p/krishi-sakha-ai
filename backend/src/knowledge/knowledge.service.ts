import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
const pdf = require('pdf-parse');

@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
  ) {}

  async getAllChunks() {
    return this.prisma.knowledge_chunks.findMany({
      orderBy: { created_at: 'desc' },
      take: 50
    });
  }

  async remove(id: number) {
    return this.prisma.knowledge_chunks.delete({
      where: { id }
    });
  }

  async processPdfUpload(file: Express.Multer.File, topic?: string) {
    this.logger.log(`[Knowledge] Processing PDF: ${file.originalname} (${file.size} bytes)`);
    
    try {
      // 1. Safe PDF Parsing
      const data = await pdf(file.buffer);
      const rawText = data.text;
      
      // 2. Sanitization: Remove NULL bytes and clean whitespace
      const cleanedText = rawText.replace(/\0/g, '').replace(/\s+/g, ' ').trim();
      
      if (!cleanedText || cleanedText.length < 50) {
        throw new Error('PDF content too short or invalid after cleaning');
      }

      // 3. Smart Chunking (1200-1500 chars with overlap)
      const chunks = this.createChunks(cleanedText, 1300, 200);
      this.logger.log(`[Knowledge] Created ${chunks.length} chunks from ${file.originalname}`);

      // 4. Save Chunks to Database immediately (Async Embedding Strategy)
      const savedChunks = [];
      for (let i = 0; i < chunks.length; i++) {
        const chunk = await this.prisma.knowledge_chunks.create({
          data: {
            topic: topic || file.originalname,
            content: chunks[i],
            source_file: file.originalname,
            chunk_index: i,
            embedding_status: 'pending'
          }
        });
        savedChunks.push(chunk);
      }

      // 5. Trigger Asynchronous Embedding Generation
      // In a full production app, this would be a BullMQ job
      this.processEmbeddingsInBackground(savedChunks);

      return {
        success: true,
        message: `Successfully uploaded ${file.originalname}. Processing ${chunks.length} chunks in background.`,
        chunkCount: chunks.length
      };

    } catch (error: any) {
      this.logger.error(`[Knowledge] PDF Processing failed: ${error.message}`);
      throw error;
    }
  }

  private createChunks(text: string, size: number, overlap: number): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      let end = start + size;
      
      // Try to break at a sentence or space
      if (end < text.length) {
        const lastSpace = text.lastIndexOf(' ', end);
        if (lastSpace > start + size * 0.8) {
          end = lastSpace;
        }
      }

      chunks.push(text.substring(start, end).trim());
      start = end - overlap;
      if (start < 0) start = 0;
      if (end >= text.length) break;
    }

    return chunks;
  }

  private async processEmbeddingsInBackground(chunks: any[]) {
    this.logger.log(`[Queue] Starting background embedding for ${chunks.length} chunks`);
    
    for (const chunk of chunks) {
      try {
        const embedding = await this.gemini.generateEmbedding(chunk.content);
        
        if (embedding) {
          // Update database with vector using raw SQL for pgvector support
          await this.prisma.$executeRawUnsafe(
            `UPDATE knowledge_chunks SET embedding = $1::vector, embedding_status = 'completed' WHERE id = $2`,
            `[${embedding.join(',')}]`,
            chunk.id
          );
        } else {
          await this.prisma.knowledge_chunks.update({
            where: { id: chunk.id },
            data: { embedding_status: 'failed' }
          });
        }
      } catch (error) {
        this.logger.error(`[Queue] Failed to embed chunk ${chunk.id}:`, error);
        await this.prisma.knowledge_chunks.update({
          where: { id: chunk.id },
          data: { embedding_status: 'failed' }
        });
      }
      
      // Rate limiting: small delay between chunks to stay within Gemini quotas
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    this.logger.log(`[Queue] Finished background embedding process`);
  }

  async saveUrlKnowledge(topic: string, content: string, url: string) {
    const cleanedContent = content.replace(/\0/g, '').trim();
    const chunks = this.createChunks(cleanedContent, 1300, 200);
    
    const savedChunks = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = await this.prisma.knowledge_chunks.create({
        data: {
          topic,
          content: chunks[i],
          source_file: url,
          chunk_index: i,
          embedding_status: 'pending'
        }
      });
      savedChunks.push(chunk);
    }

    this.processEmbeddingsInBackground(savedChunks);
    return { success: true, chunkCount: chunks.length };
  }
}
