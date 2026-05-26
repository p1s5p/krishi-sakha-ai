import { Test, TestingModule } from '@nestjs/testing';
import { DiseasePestService } from './disease-pest.service';

describe('DiseasePestService', () => {
  let service: DiseasePestService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DiseasePestService],
    }).compile();

    service = module.get<DiseasePestService>(DiseasePestService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
