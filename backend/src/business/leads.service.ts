import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface LeadContext {
  farmer_name?: string;
  farmer_phone?: string;
  farmer_district?: string;
  crop_interest?: string;
}

@Injectable()
export class LeadsService {
  private readonly logger = new Logger(LeadsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Called when a farmer taps "Call Dealer" or views a dealer profile.
   * Routes the lead to the dealer's linked business_id if one exists.
   */
  async captureFromDealer(dealerId: number, context: LeadContext) {
    const dealer = await this.prisma.dealers.findUnique({ where: { id: dealerId } });
    if (!dealer?.business_id) return; // Dealer not linked to a business account

    await this.prisma.leads.create({
      data: {
        business_id: dealer.business_id,
        farmer_name: context.farmer_name,
        farmer_phone: context.farmer_phone,
        farmer_district: context.farmer_district,
        crop_interest: context.crop_interest,
        dealer_id: dealerId,
        source: 'dealer_page',
        status: 'new',
      },
    });
    await this.incrementLeadsUsage(dealer.business_id);
    this.logger.log(`Lead captured from dealer ${dealerId} → business ${dealer.business_id}`);
  }

  /**
   * Called when a farmer clicks a sponsored product.
   */
  async captureFromProduct(productId: number, context: LeadContext) {
    const product = await this.prisma.products.findUnique({ where: { id: productId } });
    if (!product?.sponsored_by_id) return; // Not a sponsored product

    await this.prisma.leads.create({
      data: {
        business_id: product.sponsored_by_id,
        farmer_name: context.farmer_name,
        farmer_phone: context.farmer_phone,
        farmer_district: context.farmer_district,
        crop_interest: context.crop_interest,
        product_id: productId,
        source: 'product_page',
        status: 'new',
      },
    });
    await this.incrementLeadsUsage(product.sponsored_by_id);
    this.logger.log(`Lead captured from product ${productId} → business ${product.sponsored_by_id}`);
  }

  /**
   * Called when a farmer interacts with a campaign banner.
   */
  async captureFromCampaign(campaignId: number, context: LeadContext) {
    const campaign = await this.prisma.campaigns.findUnique({ where: { id: campaignId } });
    if (!campaign) return;

    await Promise.all([
      this.prisma.leads.create({
        data: {
          business_id: campaign.business_id,
          farmer_name: context.farmer_name,
          farmer_phone: context.farmer_phone,
          farmer_district: context.farmer_district,
          crop_interest: context.crop_interest,
          campaign_id: campaignId,
          source: 'campaign',
          status: 'new',
        },
      }),
      // Increment click count on campaign
      this.prisma.campaigns.update({
        where: { id: campaignId },
        data: { clicks: { increment: 1 } },
      }),
      this.incrementLeadsUsage(campaign.business_id),
    ]);
    this.logger.log(`Lead + click captured from campaign ${campaignId}`);
  }

  /**
   * Increment lead usage in subscription quota tracker.
   */
  private async incrementLeadsUsage(businessId: number) {
    try {
      await this.prisma.usage_tracking.upsert({
        where: { business_id: businessId },
        update: { leads_used: { increment: 1 } },
        create: { business_id: businessId, leads_used: 1 },
      });
      this.logger.log(`Leads usage incremented for business: ${businessId}`);
    } catch (error) {
      this.logger.error(`Error incrementing leads usage for business ${businessId}:`, error);
    }
  }

  /**
   * Increment impression count for a campaign (called when shown to farmer).
   */
  async trackImpression(campaignId: number) {
    await this.prisma.campaigns.update({
      where: { id: campaignId },
      data: { impressions: { increment: 1 } },
    }).catch(() => {}); // silent fail — non-critical
  }

  /**
   * Get sponsored campaigns matching a farmer's district/crop for the chat recommendation feed.
   * Active campaigns with sponsored delivery mode take priority.
   */
  async getSponsoredCampaigns(district?: string, crop?: string) {
    const now = new Date();
    const campaigns = await this.prisma.campaigns.findMany({
      where: {
        status: 'active',
        delivery_mode: 'sponsored',
        target_district: district ? { in: [district, null as any] } : undefined,
        target_crop: crop ? { in: [crop, null as any] } : undefined,
        OR: [
          { end_date: null },
          { end_date: { gte: now } },
        ],
      },
      include: {
        business: {
          select: { company_name: true, logo_url: true, category: true },
        },
      },
      orderBy: { impressions: 'asc' }, // Show least-shown first (fair delivery)
      take: 3,
    });

    if (campaigns.length > 0) {
      await Promise.all(
        campaigns.map(c =>
          this.prisma.campaigns.update({
            where: { id: c.id },
            data: { impressions: { increment: 1 } }
          }).catch(() => {})
        )
      );
    }

    return campaigns;
  }
}
