import { Module } from '@nestjs/common';
import { DealersService } from './dealers.service';
import { DealersController } from './dealers.controller';
import { BusinessModule } from '../business/business.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule, BusinessModule],
  providers: [DealersService],
  controllers: [DealersController],
  exports: [DealersService]
})
export class DealersModule {}
