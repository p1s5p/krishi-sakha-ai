import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LeadsService } from '../business/leads.service';

@Injectable()
export class DealersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly leadsService: LeadsService,
  ) {}

  async findNearby(lat?: number, lng?: number, radiusKm: number = 10, district?: string, limit: number = 5) {
    if (district && (!lat || !lng || isNaN(lat) || isNaN(lng))) {
      const dealersList = await (this.prisma as any).dealers.findMany({
        where: {
          district: { equals: district, mode: 'insensitive' },
          is_active: true,
        },
      });

      const businessIds = dealersList.map((d: any) => d.business_id).filter(Boolean);
      const businesses = await this.prisma.business_accounts.findMany({
        where: { id: { in: businessIds } },
        select: { id: true, plan: true }
      });
      const businessPlanMap = new Map(businesses.map(b => [b.id, b.plan]));

      return dealersList.sort((a: any, b: any) => {
        const planA = businessPlanMap.get(a.business_id) || 'free';
        const planB = businessPlanMap.get(b.business_id) || 'free';
        const premiumA = a.is_premium || ['growth', 'enterprise', 'premium'].includes(planA.toLowerCase());
        const premiumB = b.is_premium || ['growth', 'enterprise', 'premium'].includes(planB.toLowerCase());
        if (premiumA && !premiumB) return -1;
        if (!premiumA && premiumB) return 1;
        return a.id - b.id;
      }).slice(0, limit);
    }

    const latVal = lat && !isNaN(lat) ? lat : 16.7050;
    const lngVal = lng && !isNaN(lng) ? lng : 74.2433;

    return this.prisma.$queryRawUnsafe(`
      SELECT d.*, 
      ( 6371 * acos( cos( radians(${latVal}) ) * cos( radians( d.latitude ) ) 
      * cos( radians( d.longitude ) - radians(${lngVal}) ) 
      + sin( radians(${latVal}) ) * sin( radians( d.latitude ) ) ) ) AS distance,
      (CASE WHEN ba.plan IN ('Growth', 'Enterprise', 'premium', 'enterprise') THEN true ELSE d.is_premium END) as is_premium_computed
      FROM dealers d
      LEFT JOIN business_accounts ba ON d.business_id = ba.id
      WHERE d.is_active = true
      HAVING ( 6371 * acos( cos( radians(${latVal}) ) * cos( radians( d.latitude ) ) 
      * cos( radians( d.longitude ) - radians(${lngVal}) ) 
      + sin( radians(${latVal}) ) * sin( radians( d.latitude ) ) ) ) < ${radiusKm}
      ORDER BY (is_premium_computed = true OR (d.featured_until IS NOT NULL AND d.featured_until >= NOW())) DESC, distance ASC
      LIMIT ${limit}
    `);
  }

  async contactDealer(id: number, context: any) {
    const dealer = await (this.prisma as any).dealers.findUnique({ where: { id } });
    if (!dealer) {
      throw new Error(`Dealer with ID ${id} not found`);
    }
    await this.leadsService.captureFromDealer(id, context);
    return { success: true, phone: dealer.phone, shop_name: dealer.shop_name };
  }

  async findAll() {
    return (this.prisma as any).dealers.findMany();
  }

  async create(data: any) {
    return (this.prisma as any).dealers.create({ data });
  }

  async update(id: number, data: any) {
    return (this.prisma as any).dealers.update({ where: { id }, data });
  }

  async remove(id: number) {
    return (this.prisma as any).dealers.delete({ where: { id } });
  }
}
