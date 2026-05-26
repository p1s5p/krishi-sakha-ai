import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  }

  async onModuleInit() {
    // Strictest singleton check using global scope
    if ((global as any).prismaConnected) return;
    
    try {
      await this.$connect();
      (global as any).prismaConnected = true;
      this.logger.log('✅ Prisma connected to Supabase PostgreSQL (Pooled)');
    } catch (error) {
      this.logger.error('❌ Prisma connection failed');
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
    }
  }

  async onModuleDestroy() {
    if ((global as any).prismaConnected) {
      await this.$disconnect();
      (global as any).prismaConnected = false;
    }
  }
}
