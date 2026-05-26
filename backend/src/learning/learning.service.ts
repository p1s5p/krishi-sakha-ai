import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class LearningService {
  private readonly logger = new Logger(LearningService.name);

  constructor(private prisma: PrismaService) {}

  async logUserInteraction(userId: number, query: string, intent: string) {
    return (this.prisma as any).user_interactions.create({
      data: { user_id: userId, query, intent }
    });
  }

  async logProductInteraction(userId: number, productId: number, position: number, clicked: boolean = false) {
    return (this.prisma as any).product_interactions.create({
      data: { user_id: userId, product_id: productId, position, clicked }
    });
  }

  async logOutcome(userId: number, productId: number, leadGenerated: boolean) {
    return (this.prisma as any).outcomes.create({
      data: { user_id: userId, product_id: productId, lead_generated: leadGenerated }
    });
  }

  @Cron(CronExpression.EVERY_12_HOURS)
  async handleScoreRecalculation() {
    this.logger.log('Starting product behavior score recalibration...');
    
    // Fetch all products
    const products = await (this.prisma as any).products.findMany();

    for (const product of products) {
      // Calculate stats
      const totalInteractions = await (this.prisma as any).product_interactions.count({ where: { product_id: product.id } });
      const totalClicks = await (this.prisma as any).product_interactions.count({ where: { product_id: product.id, clicked: true } });
      const totalLeads = await (this.prisma as any).outcomes.count({ where: { product_id: product.id, lead_generated: true } });

      // Scoring Formula: 
      // score = (CTR * 5) + (ConversionRate * 10)
      const ctr = totalInteractions > 0 ? (totalClicks / totalInteractions) : 0;
      const conversionRate = totalClicks > 0 ? (totalLeads / totalClicks) : 0;

      const newScore = (ctr * 5) + (conversionRate * 10);

      await (this.prisma as any).products.update({
        where: { id: product.id },
        data: { behavior_score: newScore }
      });
    }

    this.logger.log('Product behavior scores updated successfully.');
  }

  async getAnalytics() {
    const topProducts = await (this.prisma as any).products.findMany({
      orderBy: { behavior_score: 'desc' },
      take: 10
    });

    const recentInteractions = await (this.prisma as any).user_interactions.count({
      where: { timestamp: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
    });

    return { topProducts, recentInteractions };
  }
}
