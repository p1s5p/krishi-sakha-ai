import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private redisClient: Redis | null = null;
  private readonly logger = new Logger(RedisService.name);
  private isOffline = false;
  private memoryCache = new Map<string, { value: string, expiry: number }>();

  async onModuleInit() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    
    try {
      this.redisClient = new Redis(redisUrl, {
        maxRetriesPerRequest: 3,
        enableOfflineQueue: false, // Don't queue requests if Redis is down
        connectTimeout: 5000,
        retryStrategy: (times) => {
          if (times > 1) {
            if (!this.isOffline) {
              this.logger.warn('⚠ Redis unavailable. Falling back to memory cache.');
              this.isOffline = true;
            }
            return null; // Stop retrying after first failure for startup speed
          }
          return 50;
        }
      });

      this.redisClient.on('error', (err) => {
        if (!this.isOffline) {
          this.logger.error(`Redis error: ${err.message}`);
          this.isOffline = true;
        }
      });

      this.redisClient.on('connect', () => {
        if (this.isOffline) this.logger.log('✨ Redis connection restored');
        else this.logger.log('✅ Redis connected');
        this.isOffline = false;
      });

    } catch (e) {
      this.isOffline = true;
      this.logger.warn('Redis initialization failed. Using memory fallback.');
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.isOffline || !this.redisClient) {
      const cached = this.memoryCache.get(key);
      if (cached && cached.expiry > Date.now()) {
        try { return JSON.parse(cached.value); } catch { return null; }
      }
      if (cached) this.memoryCache.delete(key);
      return null;
    }

    try {
      const data = await this.redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      this.isOffline = true;
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    const stringifiedValue = JSON.stringify(value);
    
    if (this.isOffline || !this.redisClient) {
      this.memoryCache.set(key, {
        value: stringifiedValue,
        expiry: Date.now() + (ttlSeconds * 1000)
      });
      return;
    }

    try {
      await this.redisClient.set(key, stringifiedValue, 'EX', ttlSeconds);
    } catch (e) {
      this.isOffline = true;
      this.logger.error('Failed to set Redis cache. Switching to memory.');
    }
  }

  async del(key: string): Promise<void> {
    this.memoryCache.delete(key);
    if (!this.isOffline && this.redisClient) {
      try { await this.redisClient.del(key); } catch (e) {}
    }
  }

  async flushAll(): Promise<void> {
    this.memoryCache.clear();
    if (!this.isOffline && this.redisClient) {
      try { await this.redisClient.flushall(); } catch (e) {}
    }
  }

  onModuleDestroy() {
    this.redisClient?.quit();
  }
}
