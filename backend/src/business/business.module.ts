import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { BusinessController } from './business.controller';
import { BusinessService } from './business.service';
import { LeadsService } from './leads.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-key-123',
      signOptions: { expiresIn: '30d' },
    }),
  ],
  controllers: [BusinessController],
  providers: [BusinessService, LeadsService],
  exports: [BusinessService, LeadsService],
})
export class BusinessModule {}
