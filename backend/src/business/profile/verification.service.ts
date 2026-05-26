import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class VerificationService {
  constructor(private readonly prisma: PrismaService) {}

  async submitForVerification(businessId: number, gstNumber?: string) {
    const profile = await this.prisma.business_profiles.findUnique({
      where: { business_id: businessId },
    });

    if (!profile) {
      throw new BadRequestException('Profile must be initialized first.');
    }

    return this.prisma.business_profiles.update({
      where: { business_id: businessId },
      data: {
        gst_number: gstNumber || profile.gst_number,
        verification_status: 'pending',
      },
    });
  }

  async updateVerificationStatus(businessId: number, status: 'pending' | 'verified' | 'rejected') {
    const isVerified = status === 'verified';

    // 1. Update business_profiles record
    const profile = await this.prisma.business_profiles.update({
      where: { business_id: businessId },
      data: { verification_status: status },
    });

    // 2. Sync is_verified on primary business_accounts table
    await this.prisma.business_accounts.update({
      where: { id: businessId },
      data: { is_verified: isVerified },
    });

    return profile;
  }
}
