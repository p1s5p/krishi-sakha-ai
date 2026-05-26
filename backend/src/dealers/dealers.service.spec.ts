import { Test, TestingModule } from '@nestjs/testing';
import { DealersService } from './dealers.service';
import { PrismaService } from '../prisma/prisma.service';
import { LeadsService } from '../business/leads.service';

describe('DealersService', () => {
  let service: DealersService;
  let prismaMock: any;
  let leadsServiceMock: any;

  beforeEach(async () => {
    prismaMock = {
      dealers: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $queryRawUnsafe: jest.fn(),
    };

    leadsServiceMock = {
      captureFromDealer: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DealersService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: LeadsService, useValue: leadsServiceMock },
      ],
    }).compile();

    service = module.get<DealersService>(DealersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('contactDealer', () => {
    it('should log a lead and return contact info if dealer exists', async () => {
      const mockDealer = { id: 1, shop_name: 'Test Shop', phone: '1234567890', business_id: 10 };
      prismaMock.dealers.findUnique.mockResolvedValue(mockDealer);

      const result = await service.contactDealer(1, { farmer_name: 'Test Farmer' });

      expect(prismaMock.dealers.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(leadsServiceMock.captureFromDealer).toHaveBeenCalledWith(1, { farmer_name: 'Test Farmer' });
      expect(result).toEqual({ success: true, phone: '1234567890', shop_name: 'Test Shop' });
    });

    it('should throw an error if dealer does not exist', async () => {
      prismaMock.dealers.findUnique.mockResolvedValue(null);

      await expect(service.contactDealer(999, {})).rejects.toThrow('Dealer with ID 999 not found');
    });
  });
});
