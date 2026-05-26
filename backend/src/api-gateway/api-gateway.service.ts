import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes, createHash } from 'crypto';

@Injectable()
export class ApiGatewayService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── API Key Lifecycle Management ─────────────────────────────────────────

  async generateApiKey(businessId: number, keyName: string): Promise<{ rawKey: string; keyRecord: any }> {
    // Generate secure random key in the format: ks_live_[32 hex characters]
    const randomHex = randomBytes(16).toString('hex');
    const rawKey = `ks_live_${randomHex}`;
    
    // Mask key (e.g. ks_live_••••••••1234)
    const maskedKey = `ks_live_••••••••${rawKey.slice(-4)}`;
    
    // Hash key with SHA-256
    const hash = createHash('sha256').update(rawKey).digest('hex');

    // Get business to check plan tier
    const biz = await this.prisma.business_accounts.findUnique({
      where: { id: businessId },
    });
    const scopePlan = biz?.plan || 'enterprise';

    const keyRecord = await this.prisma.api_keys.create({
      data: {
        business_id: businessId,
        api_key: hash,
        key_name: keyName || 'Default API Key',
        masked_key: maskedKey,
        plan: scopePlan.toLowerCase(),
        status: 'active',
      },
    });

    return {
      rawKey,
      keyRecord,
    };
  }

  async revokeApiKey(businessId: number, keyId: number): Promise<any> {
    const key = await this.prisma.api_keys.findFirst({
      where: {
        id: keyId,
        business_id: businessId,
      },
    });

    if (!key) {
      throw new NotFoundException('API Key not found or does not belong to this account.');
    }

    return this.prisma.api_keys.update({
      where: { id: keyId },
      data: { status: 'revoked' },
    });
  }

  async regenerateApiKey(businessId: number, keyId: number, keyName: string): Promise<{ rawKey: string; keyRecord: any }> {
    // Revoke old key
    await this.revokeApiKey(businessId, keyId);

    // Generate new key
    return this.generateApiKey(businessId, keyName);
  }

  async getKeysForBusiness(businessId: number): Promise<any[]> {
    return this.prisma.api_keys.findMany({
      where: {
        business_id: businessId,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  // ─── Analytics & Quotas ──────────────────────────────────────────────────

  async getUsageStats(businessId: number): Promise<any> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // Get current usage tracking record
    const usage = await this.prisma.usage_tracking.upsert({
      where: { business_id: businessId },
      update: {},
      create: { business_id: businessId },
    });

    // Fetch raw requests logs for stats
    const logs = await this.prisma.api_usage.findMany({
      where: {
        business_id: businessId,
        timestamp: { gte: thirtyDaysAgo },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    // Calculate aggregated metrics
    const totalRequests = logs.length;
    const errors = logs.filter((log) => log.status_code >= 400).length;
    const avgLatency = totalRequests > 0 
      ? Math.round(logs.reduce((acc, log) => acc + log.latency, 0) / totalRequests)
      : 0;

    // Daily breakdown for visual developer portal graph
    const dailyMap = new Map<string, { requests: number; errors: number }>();
    logs.forEach((log) => {
      const dateStr = log.timestamp.toISOString().split('T')[0];
      const current = dailyMap.get(dateStr) || { requests: 0, errors: 0 };
      current.requests += 1;
      if (log.status_code >= 400) {
        current.errors += 1;
      }
      dailyMap.set(dateStr, current);
    });

    const dailyBreakdown = Array.from(dailyMap.entries()).map(([date, data]) => ({
      date,
      requests: data.requests,
      errors: data.errors,
    })).slice(-10); // last 10 days for graph performance

    return {
      quota: {
        limit: usage.api_requests_limit || 100000,
        used: usage.api_requests_used,
        percent: Math.min(100, Math.round(((usage.api_requests_used) / (usage.api_requests_limit || 100000)) * 100)),
      },
      analytics: {
        totalRequests,
        errors,
        avgLatency,
        successRate: totalRequests > 0 ? Math.round(((totalRequests - errors) / totalRequests) * 100) : 100,
        dailyBreakdown,
      },
    };
  }

  async logUsage(businessId: number, endpoint: string, latency: number, statusCode: number, errorMsg?: string | null): Promise<any> {
    try {
      // 1. Create a detailed log entry
      await this.prisma.api_usage.create({
        data: {
          business_id: businessId,
          endpoint,
          latency,
          status_code: statusCode,
          error: errorMsg || null,
        },
      });

      // 2. Increment requests used in usage_tracking
      await this.prisma.usage_tracking.upsert({
        where: { business_id: businessId },
        update: {
          api_requests_used: { increment: 1 },
        },
        create: {
          business_id: businessId,
          api_requests_used: 1,
        },
      });
    } catch (err) {
      console.error('Failed to log API usage or increment quota:', err.message);
    }
  }
}
