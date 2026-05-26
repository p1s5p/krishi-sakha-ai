import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { LeadsService } from '../business/leads.service';
const csv = require('csv-parser');
import { Readable } from 'stream';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiService,
    private readonly leadsService: LeadsService,
  ) {}

  async findAll() {
    return (this.prisma as any).products.findMany({
      include: { crops: true }
    });
  }

  async findOne(id: number) {
    return (this.prisma as any).products.findUnique({
      where: { id },
      include: { crops: true, product_mappings: { include: { diseases: true } } }
    });
  }

  async create(data: any) {
    const { embeddingText, ...rest } = data;
    let embedding = null;
    
    if (embeddingText) {
      embedding = await this.gemini.generateEmbedding(embeddingText);
    }

    try {
      if (embedding) {
        const product = await (this.prisma as any).products.create({ data: rest });
        await this.prisma.$executeRawUnsafe(
          `UPDATE products SET embedding = $1::vector WHERE id = $2`,
          `[${embedding.join(',')}]`,
          product.id
        );
        return product;
      }
      return (this.prisma as any).products.create({ data: rest });
    } catch (e) {
      console.error(e);
      return (this.prisma as any).products.create({ data: rest });
    }
  }

  async bulkCreate(file: Express.Multer.File) {
    const results: any[] = [];
    const stream = Readable.from(file.buffer);

    return new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', (data: any) => results.push(data))
        .on('end', async () => {
          try {
            const created = [];
            for (const item of results) {
              const product = await this.create({
                name: item.name,
                category: item.category || 'seed',
                brand: item.brand,
                price: item.price ? parseFloat(item.price) : null,
                short_description: item.short_info || item.short_description,
                description: item.description || item.usage,
                buy_link: item.link || item.buy_link,
                location: item.location,
                embeddingText: `${item.name} ${item.description} ${item.category}`
              });
              created.push(product);
            }
            resolve(created);
          } catch (e) {
            reject(e);
          }
        });
    });
  }

  async update(id: number, data: any) {
    return (this.prisma as any).products.update({
      where: { id },
      data
    });
  }

  async remove(id: number) {
    return (this.prisma as any).products.delete({
      where: { id }
    });
  }

  async clickProduct(id: number, context: any) {
    const product = await (this.prisma as any).products.findUnique({ where: { id } });
    if (!product) {
      throw new Error(`Product with ID ${id} not found`);
    }
    await (this.prisma as any).products.update({
      where: { id },
      data: { behavior_score: { increment: 0.05 } }
    }).catch(() => {});

    await this.leadsService.captureFromProduct(id, context);
    return { success: true, name: product.name };
  }
}
