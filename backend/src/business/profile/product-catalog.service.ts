import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProductCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getProducts(businessId: number) {
    return this.prisma.business_products.findMany({
      where: { business_id: businessId },
      orderBy: { id: 'desc' },
    });
  }

  async getProductById(businessId: number, id: number) {
    const prod = await this.prisma.business_products.findFirst({
      where: { id, business_id: businessId },
    });
    if (!prod) {
      throw new NotFoundException('Catalog product not found.');
    }
    return prod;
  }

  async createProduct(businessId: number, data: any) {
    return this.prisma.business_products.create({
      data: {
        business_id: businessId,
        product_name: data.product_name,
        category: data.category,
        description: data.description || '',
        crops: data.crops || '',
        image_url: data.image_url || '',
        price: data.price ? Number(data.price) : null,
        product_data: data.product_data || {},
      },
    });
  }

  async updateProduct(businessId: number, id: number, data: any) {
    // Verify ownership
    await this.getProductById(businessId, id);

    return this.prisma.business_products.update({
      where: { id },
      data: {
        product_name: data.product_name,
        category: data.category,
        description: data.description,
        crops: data.crops,
        image_url: data.image_url,
        price: data.price ? Number(data.price) : null,
        product_data: data.product_data,
      },
    });
  }

  async deleteProduct(businessId: number, id: number) {
    // Verify ownership
    await this.getProductById(businessId, id);

    return this.prisma.business_products.delete({
      where: { id },
    });
  }

  async bulkUpload(businessId: number, productsList: any[]) {
    if (!productsList || productsList.length === 0) {
      return { count: 0 };
    }

    const records = productsList.map(prod => ({
      business_id: businessId,
      product_name: prod.product_name || 'Unnamed Product',
      category: prod.category || 'General',
      description: prod.description || '',
      crops: prod.crops || '',
      image_url: prod.image_url || '',
      price: prod.price ? Number(prod.price) : null,
      product_data: prod.product_data || {},
    }));

    return this.prisma.business_products.createMany({
      data: records,
    });
  }
}
