import { Module } from '@nestjs/common';
import { CropsService } from './crops.service';
import { CropsController } from './crops.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [CropsController],
  providers: [CropsService, PrismaService],
  exports: [CropsService],
})
export class CropsModule {}
