import { Test, TestingModule } from '@nestjs/testing';
import { DiseasePestController } from './disease-pest.controller';

describe('DiseasePestController', () => {
  let controller: DiseasePestController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DiseasePestController],
    }).compile();

    controller = module.get<DiseasePestController>(DiseasePestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
