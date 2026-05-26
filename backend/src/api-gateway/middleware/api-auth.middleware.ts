import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
  ForbiddenException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { createHash } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ApiAuthMiddleware implements NestMiddleware {
  // In-memory burst protection cache: Key -> Timestamps of requests in the last 60 seconds
  private static burstLimitCache = new Map<string, number[]>();
  private readonly BURST_LIMIT = 100; // max 100 requests per minute per key

  constructor(private readonly prisma: PrismaService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const apiKey = req.header('x-api-key');

    if (!apiKey) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'Missing API Key. Please provide x-api-key header.',
        error: 'Unauthorized',
      });
    }

    // 1. Generate SHA-256 Hash of the incoming API key
    const apiKeyHash = createHash('sha256').update(apiKey).digest('hex');

    // 2. Fetch the Key Details from Database
    const keyRecord = await this.prisma.api_keys.findFirst({
      where: {
        api_key: apiKeyHash,
        status: 'active',
      },
      include: {
        business: {
          include: {
            usage_tracking: true,
          },
        },
      },
    });

    if (!keyRecord) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'Invalid or revoked API Key.',
        error: 'Unauthorized',
      });
    }

    const business = keyRecord.business;
    if (!business || !business.is_active) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'Associated business account is inactive or suspended.',
        error: 'Unauthorized',
      });
    }

    // 3. Subscription & Plan Check (Only Growth and Enterprise subscriptions allowed)
    const plan = business.plan.toLowerCase();
    if (plan !== 'enterprise' && plan !== 'growth' && plan !== 'premium') {
      throw new ForbiddenException({
        statusCode: 403,
        message: 'API access is restricted to Enterprise and Growth plans. Please upgrade your plan in the developer dashboard.',
        error: 'Forbidden',
      });
    }

    // 4. Burst Protection (Sliding Window Rate Limit of 100 req/min)
    const now = Date.now();
    const requestTimes = ApiAuthMiddleware.burstLimitCache.get(apiKeyHash) || [];
    const oneMinuteAgo = now - 60000;
    
    // Filter timestamps
    const activeRequests = requestTimes.filter((time) => time > oneMinuteAgo);
    
    if (activeRequests.length >= this.BURST_LIMIT) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `Too Many Requests. Burst protection limit of ${this.BURST_LIMIT} requests/minute reached.`,
          error: 'Too Many Requests',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    activeRequests.push(now);
    ApiAuthMiddleware.burstLimitCache.set(apiKeyHash, activeRequests);

    // 5. Quota Limits Checking (Monthly Quota Limit)
    // Dynamic quota initialization if usage tracking is not loaded
    const usage =
      business.usage_tracking ||
      (await this.prisma.usage_tracking.upsert({
        where: { business_id: business.id },
        update: {},
        create: { business_id: business.id },
      }));

    let limit = usage.api_requests_limit;
    if (limit === 0) {
      // Default fallback plan limits if limit wasn't explicitly initialized
      limit = plan === 'enterprise' ? 100000 : 10000;
      await this.prisma.usage_tracking.update({
        where: { business_id: business.id },
        data: { api_requests_limit: limit },
      });
    }

    if (usage.api_requests_used >= limit) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `API request quota limit of ${limit} has been reached for this billing cycle. Buy booster packs or upgrade plan to unlock.`,
          error: 'Quota Exceeded',
          code: 'API_QUOTA_EXCEEDED',
          quota: {
            limit,
            used: usage.api_requests_used,
          },
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 6. Record last used timestamp of key in database (deferred/async for performance)
    this.prisma.api_keys
      .update({
        where: { id: keyRecord.id },
        data: { last_used_at: new Date() },
      })
      .catch((err) => console.error('Failed to update API key last used timestamp:', err.message));

    // 7. Inject business and key details to request
    (req as any).business = business;
    (req as any).apiKeyRecord = keyRecord;

    next();
  }
}
