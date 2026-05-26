import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Injectable()
export class FertilizerService {
  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
  ) {}

  async getRecommendation(cropName: string, soilType: string, phase: string) {
    const prompt = `
You are an expert agronomist providing fertilizer recommendations.
A farmer needs fertilizer advice for:
- Crop: ${cropName}
- Soil Type: ${soilType || 'Unknown'}
- Growth Phase: ${phase || 'General'}

Provide:
1. Recommended nutrient balance (NPK ratio).
2. Organic alternatives (e.g., vermicompost, cow dung manure).
3. Chemical fertilizer recommendations along with dosage.
4. Application instructions.
Make it easy to understand for an Indian farmer.`;

    const recommendation = await this.gemini.generateRawPrompt(prompt);
    return { recommendation };
  }

  async getAllFertilizers() {
    return this.prisma.fertilizers.findMany();
  }

  async create(data: any) {
    return this.prisma.fertilizers.create({ data });
  }

  async update(id: number, data: any) {
    return this.prisma.fertilizers.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.fertilizers.delete({ where: { id } });
  }
}
