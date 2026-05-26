import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';

export const REQUIRE_QUOTA_KEY = 'requireQuota';
export const RequireQuota = (resource: 'leads' | 'campaigns') =>
  SetMetadata(REQUIRE_QUOTA_KEY, resource);

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const resource = this.reflector.get<'leads' | 'campaigns'>(
      REQUIRE_QUOTA_KEY,
      context.getHandler(),
    );

    if (!resource) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.role !== 'business') {
      throw new ForbiddenException('Only business accounts can perform this action.');
    }

    const businessId = Number(user.userId);

    // Get current usage tracking state, initialize if not exists
    const usage = await this.prisma.usage_tracking.upsert({
      where: { business_id: businessId },
      update: {},
      create: { business_id: businessId },
    });

    // Check for active subscription first
    let activeSub = await this.prisma.subscriptions.findFirst({
      where: {
        business_id: businessId,
        status: 'active',
        end_date: { gte: new Date() },
      },
      include: {
        plan_relation: true,
      },
      orderBy: { created_at: 'desc' },
    });

    let planLimits: any = null;

    if (activeSub && activeSub.plan_relation) {
      planLimits = activeSub.plan_relation;
    } else {
      // Fallback: Check business account's designated plan name (backward compatible support)
      const bizAccount = await this.prisma.business_accounts.findUnique({
        where: { id: businessId },
        select: { plan: true },
      });

      const dbPlanName = this.normalizePlanName(bizAccount?.plan || 'free');
      planLimits = await this.prisma.subscription_plans.findUnique({
        where: { name: dbPlanName },
      });
    }

    if (!planLimits) {
      // Default hardcoded safety fallback if database seeding hasn't completed
      planLimits = {
        name: 'Free',
        leads_limit: 5,
        campaigns_limit: 0,
      };
    }

    let limit = 0;
    let used = 0;

    if (resource === 'leads') {
      limit = planLimits.leads_limit;
      used = usage.leads_used;
    } else if (resource === 'campaigns') {
      limit = planLimits.campaigns_limit;
      used = usage.campaigns_used;
    }

    // -1 denotes unlimited capacity
    if (limit === -1) {
      return true;
    }

    if (used >= limit) {
      throw new ForbiddenException({
        statusCode: 403,
        message: `Your ${resource} limit of ${limit} has been reached. Please upgrade your subscription plan to unlock more quota.`,
        error: 'Forbidden',
        code: 'QUOTA_EXCEEDED',
        quota: {
          resource,
          limit,
          used,
        },
      });
    }

    return true;
  }

  private normalizePlanName(plan: string): string {
    const p = plan.toLowerCase();
    if (p === 'free') return 'Free';
    if (p === 'basic' || p === 'starter') return 'Starter';
    if (p === 'premium' || p === 'growth') return 'Growth';
    if (p === 'enterprise') return 'Enterprise';
    return 'Free';
  }
}
