import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(businessId: number) {
    let profile = await this.prisma.business_profiles.findUnique({
      where: { business_id: businessId },
      include: {
        coverage: true,
        targeting: true,
        products: true,
        business_account: {
          select: {
            company_name: true,
            email: true,
            phone: true,
            category: true,
            plan: true,
            is_verified: true,
            logo_url: true,
            website: true,
          },
        },
      },
    });

    // Auto-initialize profile if it does not exist
    if (!profile) {
      const account = await this.prisma.business_accounts.findUnique({
        where: { id: businessId },
      });
      if (!account) {
        throw new NotFoundException('Business account not found.');
      }

      profile = await this.prisma.business_profiles.create({
        data: {
          business_id: businessId,
          business_type: this.mapCategoryToType(account.category),
          company_name: account.company_name,
          description: '',
          logo_url: account.logo_url || '',
          phone: account.phone || '',
          email: account.email,
          website: account.website || '',
          gst_number: '',
          verification_status: account.is_verified ? 'verified' : 'pending',
        },
        include: {
          coverage: true,
          targeting: true,
          products: true,
          business_account: {
            select: {
              company_name: true,
              email: true,
              phone: true,
              category: true,
              plan: true,
              is_verified: true,
              logo_url: true,
              website: true,
            },
          },
        },
      });
    }

    return profile;
  }

  async updateProfile(businessId: number, data: any) {
    // Make sure profile exists
    await this.getProfile(businessId);

    const updated = await this.prisma.business_profiles.update({
      where: { business_id: businessId },
      data: {
        company_name: data.company_name,
        business_type: data.business_type,
        description: data.description,
        logo_url: data.logo_url,
        phone: data.phone,
        email: data.email,
        website: data.website,
        gst_number: data.gst_number,
      },
    });

    // Keep core business_accounts record updated in sync
    await this.prisma.business_accounts.update({
      where: { id: businessId },
      data: {
        company_name: data.company_name,
        phone: data.phone,
        logo_url: data.logo_url,
        website: data.website,
      },
    });

    // Update targeting if provided
    if (data.targeting) {
      await this.prisma.business_targeting.upsert({
        where: { business_id: businessId },
        update: {
          crops: data.targeting.crops || [],
          districts: data.targeting.districts || [],
          seasonal_focus: data.targeting.seasonal_focus || '',
        },
        create: {
          business_id: businessId,
          crops: data.targeting.crops || [],
          districts: data.targeting.districts || [],
          seasonal_focus: data.targeting.seasonal_focus || '',
        },
      });
    }

    return this.getProfile(businessId);
  }

  private mapCategoryToType(category: string): string {
    const cat = category.toLowerCase();
    if (cat.includes('dealer')) return 'Dealer';
    if (cat.includes('manufacturer')) return 'Manufacturer';
    if (cat.includes('advisor') || cat.includes('consult')) return 'Advisor';
    if (cat.includes('distributor')) return 'Distributor';
    return 'Agribusiness';
  }
}
