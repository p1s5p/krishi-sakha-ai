import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class BusinessService implements OnModuleInit {
  private readonly logger = new Logger(BusinessService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) { }

  async onModuleInit() {
    await this.seedPlans();
  }

  private async seedPlans() {
    this.logger.log('Checking subscription plans...');
    const defaultPlans = [
      {
        name: 'Free',
        price: 0.00,
        leads_limit: 5,
        campaigns_limit: 0,
        features: ['leads_tracking'],
      },
      {
        name: 'Starter',
        price: 999.00,
        leads_limit: 200,
        campaigns_limit: 3,
        features: [
          'leads_tracking',
          'sponsored_recommendations',
          'campaigns_management',
        ],
      },
      {
        name: 'Growth',
        price: 2999.00,
        leads_limit: -1, // -1 means unlimited
        campaigns_limit: 20,
        features: [
          'leads_tracking',
          'sponsored_recommendations',
          'campaigns_management',
          'whatsapp_broadcasts',
          'intelligence_dashboard',
          'featured_listing',
        ],
      },
      {
        name: 'Enterprise',
        price: 9999.00,
        leads_limit: -1,
        campaigns_limit: -1,
        features: [
          'leads_tracking',
          'sponsored_recommendations',
          'campaigns_management',
          'whatsapp_broadcasts',
          'intelligence_dashboard',
          'featured_listing',
          'ai_campaign_engine',
          'demand_maps',
          'custom_reports',
        ],
      },
    ];

    for (const plan of defaultPlans) {
      await this.prisma.subscription_plans.upsert({
        where: { name: plan.name },
        update: {
          price: plan.price,
          leads_limit: plan.leads_limit,
          campaigns_limit: plan.campaigns_limit,
          features: plan.features,
        },
        create: {
          name: plan.name,
          price: plan.price,
          leads_limit: plan.leads_limit,
          campaigns_limit: plan.campaigns_limit,
          features: plan.features,
        },
      });
    }
    this.logger.log('Subscription plans successfully verified/seeded.');
  }

  // ─── Auth ────────────────────────────────────────────────────────────────

  async register(data: {
    company_name: string;
    email: string;
    password: string;
    phone?: string;
    category: string;
    district?: string;
    state?: string;
    website?: string;
  }) {
    const existing = await this.prisma.business_accounts.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      throw new ConflictException('A business account with this email already exists.');
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const account = await this.prisma.business_accounts.create({
      data: {
        company_name: data.company_name,
        email: data.email,
        password: hashed,
        phone: data.phone,
        category: data.category,
        district: data.district,
        state: data.state,
        website: data.website,
        plan: 'free',
      },
    });

    return this.signToken(account);
  }

  async login(email: string, password: string) {
    const account = await this.prisma.business_accounts.findUnique({
      where: { email },
    });
    if (!account) throw new UnauthorizedException('Invalid credentials.');

    const valid = await bcrypt.compare(password, account.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials.');

    if (!account.is_active)
      throw new UnauthorizedException('Your account has been deactivated. Please contact support.');

    return this.signToken(account);
  }

  private signToken(account: any) {
    const payload = {
      sub: account.id,
      email: account.email,
      role: 'business',
      plan: account.plan,
    };
    return {
      access_token: this.jwtService.sign(payload),
      business: {
        id: account.id,
        company_name: account.company_name,
        email: account.email,
        category: account.category,
        plan: account.plan,
        is_verified: account.is_verified,
      },
    };
  }

  // ─── Forgot / Reset Password ─────────────────────────────────────────────

  async forgotPassword(email: string) {
    const account = await this.prisma.business_accounts.findUnique({ where: { email } });
    // Always respond with success to prevent user enumeration
    if (!account) {
      return { success: true, message: 'If an account with that email exists, a reset link has been sent.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.prisma.business_accounts.update({
      where: { email },
      data: {
        password_reset_token: token,
        password_reset_expires: expires,
      },
    });

    // In production: send email with reset link
    // For now, return the token in development so the UI can redirect
    const isDev = process.env.NODE_ENV !== 'production';
    this.logger.log(`[ForgotPassword] Reset token for ${email}: ${token}`);

    return {
      success: true,
      message: 'Password reset link generated.',
      ...(isDev && { reset_token: token }), // only returned in development
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const account = await this.prisma.business_accounts.findFirst({
      where: {
        password_reset_token: token,
        password_reset_expires: { gte: new Date() },
      },
    });

    if (!account) {
      throw new UnauthorizedException('Reset token is invalid or has expired.');
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await this.prisma.business_accounts.update({
      where: { id: account.id },
      data: {
        password: hashed,
        password_reset_token: null,
        password_reset_expires: null,
      },
    });

    return { success: true, message: 'Password has been reset successfully. You can now log in.' };
  }

  // ─── Dashboard ───────────────────────────────────────────────────────────

  async getDashboard(businessId: number) {
    const [
      totalLeads,
      newLeads,
      activeCampaigns,
      totalCampaigns,
      subscription,
      recentLeads,
      campaignStats,
    ] = await Promise.all([
      this.prisma.leads.count({ where: { business_id: businessId } }),
      this.prisma.leads.count({ where: { business_id: businessId, status: 'new' } }),
      this.prisma.campaigns.count({ where: { business_id: businessId, status: 'active' } }),
      this.prisma.campaigns.count({ where: { business_id: businessId } }),
      this.prisma.subscriptions.findFirst({
        where: { business_id: businessId, status: 'active' },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.leads.findMany({
        where: { business_id: businessId },
        orderBy: { created_at: 'desc' },
        take: 5,
      }),
      this.prisma.campaigns.aggregate({
        where: { business_id: businessId },
        _sum: { impressions: true, clicks: true },
      }),
    ]);

    return {
      kpis: {
        total_leads: totalLeads,
        new_leads: newLeads,
        active_campaigns: activeCampaigns,
        total_campaigns: totalCampaigns,
        total_impressions: campaignStats._sum.impressions ?? 0,
        total_clicks: campaignStats._sum.clicks ?? 0,
        ctr:
          (campaignStats._sum.impressions ?? 0) > 0
            ? (
              ((campaignStats._sum.clicks ?? 0) /
                (campaignStats._sum.impressions ?? 1)) *
              100
            ).toFixed(1) + '%'
            : '0%',
      },
      subscription: subscription
        ? { plan: subscription.plan, status: subscription.status, end_date: subscription.end_date }
        : { plan: 'free', status: 'active', end_date: null },
      recent_leads: recentLeads,
    };
  }

  // ─── Campaigns ───────────────────────────────────────────────────────────

  async getCampaigns(businessId: number) {
    return this.prisma.campaigns.findMany({
      where: { business_id: businessId },
      orderBy: { created_at: 'desc' },
    });
  }

  async createCampaign(
    businessId: number,
    data: {
      title: string;
      message: string;
      target_district?: string;
      target_crop?: string;
      budget?: number;
      start_date?: string;
      end_date?: string;
    },
  ) {
    const campaign = await this.prisma.campaigns.create({
      data: {
        business_id: businessId,
        title: data.title,
        message: data.message,
        target_district: data.target_district,
        target_crop: data.target_crop,
        budget: data.budget,
        start_date: data.start_date ? new Date(data.start_date) : undefined,
        end_date: data.end_date ? new Date(data.end_date) : undefined,
        status: 'draft',
        delivery_mode: 'sponsored', // admin can override
      },
    });

    // Increment campaign quota usage
    await this.prisma.usage_tracking.upsert({
      where: { business_id: businessId },
      update: { campaigns_used: { increment: 1 } },
      create: { business_id: businessId, campaigns_used: 1 },
    }).catch(err => {
      this.logger.error(`Error incrementing campaigns usage for business ${businessId}:`, err);
    });

    return campaign;
  }

  async updateCampaignStatus(
    businessId: number,
    campaignId: number,
    status: string,
  ) {
    const campaign = await this.prisma.campaigns.findFirst({
      where: { id: campaignId, business_id: businessId },
    });
    if (!campaign) throw new NotFoundException('Campaign not found.');
    return this.prisma.campaigns.update({
      where: { id: campaignId },
      data: { status },
    });
  }

  // ─── Leads ───────────────────────────────────────────────────────────────

  async getLeads(businessId: number, status?: string) {
    return this.prisma.leads.findMany({
      where: {
        business_id: businessId,
        ...(status ? { status } : {}),
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async updateLeadStatus(businessId: number, leadId: number, status: string, notes?: string) {
    const lead = await this.prisma.leads.findFirst({
      where: { id: leadId, business_id: businessId },
    });
    if (!lead) throw new NotFoundException('Lead not found.');
    return this.prisma.leads.update({
      where: { id: leadId },
      data: { status, ...(notes ? { notes } : {}) },
    });
  }

  // ─── Subscription / Billing ──────────────────────────────────────────────

  async getSubscription(businessId: number) {
    const sub = await this.prisma.subscriptions.findFirst({
      where: { business_id: businessId, status: 'active' },
      orderBy: { created_at: 'desc' },
    });
    return sub ?? { plan: 'free', status: 'none' };
  }

  async createSubscription(
    businessId: number,
    data: { plan: string; instamojo_ref?: string },
  ) {
    const planPrices: Record<string, number> = {
      basic: 999,
      premium: 2999,
      enterprise: 9999,
    };

    const price = planPrices[data.plan] ?? 999;

    // Expire any existing active subscription
    await this.prisma.subscriptions.updateMany({
      where: { business_id: businessId, status: 'active' },
      data: { status: 'cancelled' },
    });

    const sub = await this.prisma.subscriptions.create({
      data: {
        business_id: businessId,
        plan: data.plan,
        price,
        billing_cycle: 'monthly',
        instamojo_ref: data.instamojo_ref,
        start_date: new Date(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    // Update the account's plan field
    await this.prisma.business_accounts.update({
      where: { id: businessId },
      data: { plan: data.plan },
    });

    return sub;
  }

  async createRazorpayOrder(businessId: number, planName: string) {
    const plan = await this.prisma.subscription_plans.findUnique({
      where: { name: this.normalizePlanName(planName) },
    });
    if (!plan) throw new NotFoundException('Plan not found.');

    const amountInPaise = Math.round(Number(plan.price) * 100);
    const receipt = `rcpt_biz_${businessId}_${Date.now()}`;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    let orderId = `order_sim_${Math.random().toString(36).substring(2, 15)}`;

    if (keyId && keySecret && keyId !== 'mock' && keyId !== 'simulated') {
      try {
        const response = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64'),
          },
          body: JSON.stringify({
            amount: amountInPaise,
            currency: 'INR',
            receipt,
          }),
        });
        const data: any = await response.json();
        if (data && data.id) {
          orderId = data.id;
        } else {
          this.logger.warn('Razorpay order creation failed, falling back to simulation: ' + JSON.stringify(data));
        }
      } catch (err) {
        this.logger.error('Razorpay API error, falling back to simulation', err);
      }
    } else {
      this.logger.log(`Razorpay running in sandbox simulation mode for plan: ${planName}`);
    }

    // Log the pending payment
    await this.prisma.payments.create({
      data: {
        business_id: businessId,
        amount: plan.price,
        currency: 'INR',
        status: 'pending',
        payment_method: 'razorpay',
        gateway_ref_id: orderId,
        billing_period: this.getCurrentBillingPeriod(),
      },
    });

    return {
      id: orderId,
      amount: amountInPaise,
      currency: 'INR',
      key: keyId || 'rzp_test_mock_key_id_123',
    };
  }

  async verifyRazorpayPayment(
    businessId: number,
    data: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      planName: string;
    },
  ) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const planNameNormalized = this.normalizePlanName(data.planName);

    const plan = await this.prisma.subscription_plans.findUnique({
      where: { name: planNameNormalized },
    });
    if (!plan) throw new NotFoundException('Plan not found.');

    let isValid = false;

    if (keyId && keySecret && keyId !== 'mock' && keyId !== 'simulated') {
      const body = data.razorpay_order_id + '|' + data.razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body)
        .digest('hex');
      isValid = expectedSignature === data.razorpay_signature;
    } else {
      // Sandbox validation auto-approves
      isValid = true;
      this.logger.log('Razorpay Sandbox: automatically verifying simulated signature.');
    }

    if (!isValid) {
      // Mark transaction failed
      await this.prisma.payments.updateMany({
        where: { gateway_ref_id: data.razorpay_order_id },
        data: { status: 'failed' },
      });
      throw new UnauthorizedException('Payment verification failed. Invalid signature.');
    }

    // 1. Update Payment Transaction Log
    await this.prisma.payments.updateMany({
      where: { gateway_ref_id: data.razorpay_order_id },
      data: {
        status: 'completed',
        gateway_ref_id: data.razorpay_payment_id, // link to finalized payment id
      },
    });

    // 2. Expire all existing subscriptions for the business
    await this.prisma.subscriptions.updateMany({
      where: { business_id: businessId, status: 'active' },
      data: { status: 'expired' },
    });

    // 3. Create active subscription linking to subscription_plans
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30); // 30 days billing period

    const newSub = await this.prisma.subscriptions.create({
      data: {
        business_id: businessId,
        plan: data.planName,
        plan_id: plan.id,
        price: plan.price,
        billing_cycle: 'monthly',
        status: 'active',
        razorpay_order_id: data.razorpay_order_id,
        razorpay_payment_id: data.razorpay_payment_id,
        start_date: start,
        end_date: end,
      },
    });

    // 4. Update core Business Plan column
    await this.prisma.business_accounts.update({
      where: { id: businessId },
      data: { plan: data.planName },
    });

    // 5. Reset Quota Usage tracking boundaries
    let apiRequestsLimit = 0;
    if (planNameNormalized === 'Enterprise') apiRequestsLimit = 100000;
    else if (planNameNormalized === 'Growth') apiRequestsLimit = 10000;

    await this.prisma.usage_tracking.upsert({
      where: { business_id: businessId },
      update: {
        leads_used: 0,
        campaigns_used: 0,
        broadcasts_used: 0,
        api_requests_used: 0,
        api_requests_limit: apiRequestsLimit,
        last_reset: start,
      },
      create: {
        business_id: businessId,
        leads_used: 0,
        campaigns_used: 0,
        broadcasts_used: 0,
        api_requests_used: 0,
        api_requests_limit: apiRequestsLimit,
        last_reset: start,
      },
    });

    return {
      status: 'success',
      message: `Subscription successfully upgraded to ${data.planName}!`,
      subscription: newSub,
    };
  }

  async buyAddon(
    businessId: number,
    data: {
      addonId: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
    },
  ) {
    const addonPrices: Record<string, number> = {
      leads_pack_500: 499,
      campaigns_pack_5: 299,
      spotlight_boost: 1999,
      api_booster_50k: 2999,
    };

    const price = addonPrices[data.addonId];
    if (price === undefined) throw new NotFoundException('Addon not found.');

    // 1. Record completed payment
    await this.prisma.payments.create({
      data: {
        business_id: businessId,
        amount: price,
        currency: 'INR',
        status: 'completed',
        payment_method: 'razorpay',
        gateway_ref_id: data.razorpay_payment_id || `addon_ref_${Date.now()}`,
        billing_period: this.getCurrentBillingPeriod(),
      },
    });

    // 2. Apply the addon benefits
    if (data.addonId === 'leads_pack_500') {
      const usage = await this.prisma.usage_tracking.findUnique({
        where: { business_id: businessId },
      });
      const currentUsed = usage ? usage.leads_used : 0;
      const newUsed = Math.max(0, currentUsed - 500);

      await this.prisma.usage_tracking.upsert({
        where: { business_id: businessId },
        update: { leads_used: newUsed },
        create: { business_id: businessId, leads_used: 0 },
      });
    } else if (data.addonId === 'campaigns_pack_5') {
      const usage = await this.prisma.usage_tracking.findUnique({
        where: { business_id: businessId },
      });
      const currentUsed = usage ? usage.campaigns_used : 0;
      const newUsed = Math.max(0, currentUsed - 5);

      await this.prisma.usage_tracking.upsert({
        where: { business_id: businessId },
        update: { campaigns_used: newUsed },
        create: { business_id: businessId, campaigns_used: 0 },
      });
    } else if (data.addonId === 'spotlight_boost') {
      // Find associate dealer profile
      const dealer = await this.prisma.dealers.findFirst({
        where: { business_id: businessId },
      });
      if (dealer) {
        const until = new Date();
        until.setDate(until.getDate() + 30);
        await this.prisma.dealers.update({
          where: { id: dealer.id },
          data: {
            is_premium: true,
            featured_until: until,
          },
        });
      }
    } else if (data.addonId === 'api_booster_50k') {
      const usage = await this.prisma.usage_tracking.findUnique({
        where: { business_id: businessId },
      });
      const currentLimit = usage ? usage.api_requests_limit : 0;
      const newLimit = currentLimit + 50000;

      await this.prisma.usage_tracking.upsert({
        where: { business_id: businessId },
        update: { api_requests_limit: newLimit },
        create: { business_id: businessId, api_requests_limit: 50000, api_requests_used: 0 },
      });
    }

    return {
      status: 'success',
      message: `Addon ${data.addonId} successfully purchased and applied!`,
    };
  }

  async getSubscriptionUsage(businessId: number) {
    let usage = await this.prisma.usage_tracking.findUnique({
      where: { business_id: businessId },
    });
    if (!usage) {
      usage = await this.prisma.usage_tracking.create({
        data: { business_id: businessId },
      });
    }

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

    let planDetails: any = null;

    if (activeSub && activeSub.plan_relation) {
      planDetails = activeSub.plan_relation;
    } else {
      const bizAccount = await this.prisma.business_accounts.findUnique({
        where: { id: businessId },
        select: { plan: true },
      });
      const dbPlanName = this.normalizePlanName(bizAccount?.plan || 'free');
      planDetails = await this.prisma.subscription_plans.findUnique({
        where: { name: dbPlanName },
      });
    }

    if (!planDetails) {
      planDetails = {
        name: 'Free',
        price: 0,
        leads_limit: 5,
        campaigns_limit: 0,
        features: ['leads_tracking'],
      };
    }

    // Fetch invoices / transactions history
    const transactions = await this.prisma.payments.findMany({
      where: { business_id: businessId },
      orderBy: { created_at: 'desc' },
      take: 10,
    });

    return {
      plan: {
        name: planDetails.name,
        price: planDetails.price,
        leads_limit: planDetails.leads_limit,
        campaigns_limit: planDetails.campaigns_limit,
        features: planDetails.features,
      },
      usage: {
        leads_used: usage.leads_used,
        campaigns_used: usage.campaigns_used,
        broadcasts_used: usage.broadcasts_used,
        api_requests_used: usage.api_requests_used,
        api_requests_limit: usage.api_requests_limit,
        last_reset: usage.last_reset,
      },
      subscription: activeSub ? {
        id: activeSub.id,
        status: activeSub.status,
        start_date: activeSub.start_date,
        end_date: activeSub.end_date,
        auto_renew: activeSub.auto_renew,
      } : {
        status: 'none',
        end_date: null,
      },
      transactions: transactions.map(t => ({
        id: t.id,
        amount: t.amount,
        status: t.status,
        payment_method: t.payment_method,
        gateway_ref_id: t.gateway_ref_id,
        billing_period: t.billing_period,
        created_at: t.created_at,
      })),
    };
  }

  async processRazorpayWebhook(body: any, signature: string) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (webhookSecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(body))
        .digest('hex');
      if (expectedSignature !== signature) {
        this.logger.warn('Razorpay webhook signature mismatch.');
        return { status: 'ignored', reason: 'invalid_signature' };
      }
    }

    const event = body.event;
    if (event === 'payment.captured' || event === 'order.paid') {
      const orderId = body.payload?.payment?.entity?.order_id || body.payload?.order?.entity?.id;
      if (orderId) {
        const payment = await this.prisma.payments.findFirst({
          where: { gateway_ref_id: orderId, status: 'pending' },
        });

        if (payment) {
          await this.prisma.payments.update({
            where: { id: payment.id },
            data: { status: 'completed' },
          });

          const sub = await this.prisma.subscriptions.findFirst({
            where: { razorpay_order_id: orderId },
          });
          if (sub && sub.status !== 'active') {
            await this.prisma.subscriptions.update({
              where: { id: sub.id },
              data: { status: 'active' },
            });
          }
        }
      }
    }

    return { status: 'processed' };
  }

  private getCurrentBillingPeriod(): string {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const d = new Date();
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  private normalizePlanName(plan: string): string {
    const p = plan.toLowerCase();
    if (p === 'free') return 'Free';
    if (p === 'basic' || p === 'starter') return 'Starter';
    if (p === 'premium' || p === 'growth') return 'Growth';
    if (p === 'enterprise') return 'Enterprise';
    return 'Free';
  }

  // ─── Analytics ───────────────────────────────────────────────────────────

  async getAnalytics(businessId: number) {
    const [leadsByDistrict, leadsBySource, leadsByStatus, campaignPerformance] =
      await Promise.all([
        // Leads by district
        this.prisma.$queryRaw<any[]>`
          SELECT farmer_district as district, COUNT(*) as count
          FROM leads
          WHERE business_id = ${businessId}
          GROUP BY farmer_district
          ORDER BY count DESC
          LIMIT 10
        `,
        // Leads by source
        this.prisma.$queryRaw<any[]>`
          SELECT source, COUNT(*) as count
          FROM leads
          WHERE business_id = ${businessId}
          GROUP BY source
          ORDER BY count DESC
        `,
        // Leads by status
        this.prisma.$queryRaw<any[]>`
          SELECT status, COUNT(*) as count
          FROM leads
          WHERE business_id = ${businessId}
          GROUP BY status
        `,
        // Campaign performance
        this.prisma.campaigns.findMany({
          where: { business_id: businessId },
          select: {
            id: true,
            title: true,
            impressions: true,
            clicks: true,
            status: true,
            target_district: true,
            target_crop: true,
          },
          orderBy: { impressions: 'desc' },
        }),
      ]);

    return {
      leads_by_district: leadsByDistrict.map((r: any) => ({
        district: r.district ?? 'Unknown',
        count: Number(r.count),
      })),
      leads_by_source: leadsBySource.map((r: any) => ({
        source: r.source ?? 'Unknown',
        count: Number(r.count),
      })),
      leads_by_status: leadsByStatus.map((r: any) => ({
        status: r.status,
        count: Number(r.count),
      })),
      campaign_performance: campaignPerformance,
    };
  }

  // ─── Admin: List all business accounts ──────────────────────────────────

  async adminListBusinesses(filters: { plan?: string; category?: string; is_verified?: boolean }) {
    return this.prisma.business_accounts.findMany({
      where: {
        ...(filters.plan ? { plan: filters.plan } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.is_verified !== undefined ? { is_verified: filters.is_verified } : {}),
      },
      select: {
        id: true,
        company_name: true,
        email: true,
        phone: true,
        category: true,
        district: true,
        plan: true,
        is_verified: true,
        is_active: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async adminListCampaigns() {
    return this.prisma.campaigns.findMany({
      include: {
        business: {
          select: {
            company_name: true,
            email: true,
            plan: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async adminVerifyBusiness(businessId: number, verified: boolean) {
    return this.prisma.business_accounts.update({
      where: { id: businessId },
      data: { is_verified: verified },
    });
  }

  async adminSetCampaignDelivery(campaignId: number, deliveryMode: 'sponsored' | 'whatsapp_broadcast') {
    return this.prisma.campaigns.update({
      where: { id: campaignId },
      data: { delivery_mode: deliveryMode },
    });
  }

  async getPlans() {
    return this.prisma.subscription_plans.findMany({
      orderBy: { price: 'asc' },
    });
  }
}
