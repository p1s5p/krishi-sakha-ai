import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { LeadsService } from '../business/leads.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prismaMock: any;
  let geminiMock: any;
  let leadsServiceMock: any;

  beforeEach(async () => {
    prismaMock = {
      products: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    geminiMock = {
      generateEmbedding: jest.fn(),
    };

    leadsServiceMock = {
      captureFromProduct: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: GeminiService, useValue: geminiMock },
        { provide: LeadsService, useValue: leadsServiceMock },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('clickProduct', () => {
    it('should increment behavior score and capture lead', async () => {
      const mockProduct = { id: 1, name: 'Test Product' };
      prismaMock.products.findUnique.mockResolvedValue(mockProduct);
      prismaMock.products.update.mockResolvedValue({ ...mockProduct, behavior_score: 0.05 });

      const result = await service.clickProduct(1, { farmer_name: 'Test Farmer' });

      expect(prismaMock.products.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prismaMock.products.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { behavior_score: { increment: 0.05 } },
      });
      expect(leadsServiceMock.captureFromProduct).toHaveBeenCalledWith(1, { farmer_name: 'Test Farmer' });
      expect(result).toEqual({ success: true, name: 'Test Product' });
    });

    it('should throw an error if product does not exist', async () => {
      prismaMock.products.findUnique.mockResolvedValue(null);

      await expect(service.clickProduct(999, {})).rejects.toThrow('Product with ID 999 not found');
    });
  });
});
