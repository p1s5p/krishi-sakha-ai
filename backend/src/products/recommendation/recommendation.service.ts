import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GeminiService } from '../../gemini/gemini.service';

@Injectable()
export class RecommendationService {
  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService
  ) {}

  async getRecommendations(query?: string, cropId?: number, diseaseId?: number) {
    let products = [];

    // 1. Direct Mapping search
    if (cropId || diseaseId) {
      const mappings = await (this.prisma as any).product_mappings.findMany({
        where: {
          crop_id: cropId ? +cropId : undefined,
          disease_id: diseaseId ? +diseaseId : undefined,
        },
        include: { products: true }
      });
      const rawProducts = mappings.map((m: any) => m.products).filter(Boolean);

      // Extract unique sponsor IDs and fetch B2B plans to apply premium revenue boost
      const sponsorIds = rawProducts.map((p: any) => p.sponsored_by_id).filter(Boolean);
      const sponsors = await this.prisma.business_accounts.findMany({
        where: { id: { in: sponsorIds } },
        select: { id: true, plan: true }
      });
      const sponsorPlanMap = new Map(sponsors.map(s => [s.id, s.plan]));

      products = rawProducts.sort((a: any, b: any) => {
        const planA = sponsorPlanMap.get(a.sponsored_by_id) || 'free';
        const planB = sponsorPlanMap.get(b.sponsored_by_id) || 'free';
        const scoreA = (a.is_sponsored ? 1 : 0) + (['growth', 'enterprise', 'premium'].includes(planA.toLowerCase()) ? 2 : 0);
        const scoreB = (b.is_sponsored ? 1 : 0) + (['growth', 'enterprise', 'premium'].includes(planB.toLowerCase()) ? 2 : 0);
        if (scoreA !== scoreB) return scoreB - scoreA;
        return (b.behavior_score ?? 0) - (a.behavior_score ?? 0);
      });
    }

    // 2. Semantic Search if query exists
    if (query) {
      try {
        const cleanedQuery = query.replace(/\0/g, '').trim();
        const embedding = await this.gemini.generateEmbedding(cleanedQuery);
        
        if (embedding && embedding.length > 0) {
          const vectorString = `[${embedding.join(',')}]`;
          
          // Postgres raw vector query joining products with B2B sponsor accounts
          // subtracting distance score (equivalent to boosting relevance ranking) if sponsor is premium B2B SaaS account
          const semanticResults: any[] = await this.prisma.$queryRawUnsafe(
            `SELECT p.id, p.name, p.category, p.description, p.brand, p.price, p.behavior_score, p.is_sponsored 
             FROM products p
             LEFT JOIN business_accounts ba ON p.sponsored_by_id = ba.id
             ORDER BY (p.embedding <=> $1::vector) 
                      - (p.behavior_score * 0.1) 
                      - (CASE WHEN p.is_sponsored = true THEN 0.2 ELSE 0.0 END)
                      - (CASE WHEN ba.plan IN ('Growth', 'Enterprise', 'premium', 'enterprise') THEN 0.3 ELSE 0.0 END)
             LIMIT 5`,
            vectorString
          );
          
          // Merge and unique
          const existingIds = new Set(products.map((p: any) => p.id));
          semanticResults.forEach((p: any) => {
            if (!existingIds.has(p.id)) {
              products.push(p);
            }
          });
        }
      } catch (error) {
        console.error('Semantic search failed:', error);
      }
    }

    // 3. Simple category backup if still empty
    if (products.length === 0) {
      const rawBackup = await (this.prisma as any).products.findMany({ 
        take: 10 
      });

      const sponsorIds = rawBackup.map((p: any) => p.sponsored_by_id).filter(Boolean);
      const sponsors = await this.prisma.business_accounts.findMany({
        where: { id: { in: sponsorIds } },
        select: { id: true, plan: true }
      });
      const sponsorPlanMap = new Map(sponsors.map(s => [s.id, s.plan]));

      products = rawBackup.sort((a: any, b: any) => {
        const planA = sponsorPlanMap.get(a.sponsored_by_id) || 'free';
        const planB = sponsorPlanMap.get(b.sponsored_by_id) || 'free';
        const scoreA = (a.is_sponsored ? 1 : 0) + (['growth', 'enterprise', 'premium'].includes(planA.toLowerCase()) ? 2 : 0);
        const scoreB = (b.is_sponsored ? 1 : 0) + (['growth', 'enterprise', 'premium'].includes(planB.toLowerCase()) ? 2 : 0);
        if (scoreA !== scoreB) return scoreB - scoreA;
        return (b.behavior_score ?? 0) - (a.behavior_score ?? 0);
      }).slice(0, 4);
    }

    return products;
  }
}
