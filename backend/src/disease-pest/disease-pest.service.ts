import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';

@Injectable()
export class DiseasePestService {
  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
  ) {}

  async diagnose(cropName: string, symptoms: string) {
    const prompt = `
You are an expert plant pathologist and agricultural advisor.
A farmer has reported the following symptoms for their crop:
- Crop: ${cropName}
- Symptoms: ${symptoms}

Please provide:
1. Potential disease(s) or pest(s).
2. Recommended immediate actions.
3. Long-term treatment and preventive measures.
Make it concise and easy to understand.`;

    const advice = await this.gemini.generateRawPrompt(prompt);
    return { diagnosis: advice };
  }

  async getDiseasesByCrop(cropId: number) {
    return this.prisma.diseases.findMany({
      where: { crop_id: cropId },
    });
  }

  async findAll() {
    return this.prisma.diseases.findMany();
  }

  async addDisease(data: any) {
    return this.prisma.diseases.create({
      data,
    });
  }

  async update(id: number, data: any) {
    return this.prisma.diseases.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.diseases.delete({
      where: { id },
    });
  }
}
