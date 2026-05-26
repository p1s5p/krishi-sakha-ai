import { Test, TestingModule } from '@nestjs/testing';
import { ChatBrainService } from './chat-brain.service';

describe('ChatBrainService', () => {
  let service: ChatBrainService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChatBrainService],
    }).compile();

    service = module.get<ChatBrainService>(ChatBrainService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
