import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CoverageService {
  constructor(private readonly prisma: PrismaService) {}

  async updateCoverage(businessId: number, coverages: { district: string; taluka?: string }[]) {
    // We clean up existing coverage first
    await this.prisma.business_coverage.deleteMany({
      where: { business_id: businessId },
    });

    if (coverages && coverages.length > 0) {
      // Re-insert new coverage items
      await this.prisma.business_coverage.createMany({
        data: coverages.map(cov => ({
          business_id: businessId,
          district: cov.district,
          taluka: cov.taluka || '',
        })),
      });
    }

    return this.prisma.business_coverage.findMany({
      where: { business_id: businessId },
    });
  }

  async getCoverage(businessId: number) {
    return this.prisma.business_coverage.findMany({
      where: { business_id: businessId },
    });
  }
}
