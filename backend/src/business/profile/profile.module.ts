import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { CoverageService } from './coverage.service';
import { VerificationService } from './verification.service';
import { ProductCatalogService } from './product-catalog.service';

@Module({
  imports: [PrismaModule],
  controllers: [ProfileController],
  providers: [
    ProfileService,
    CoverageService,
    VerificationService,
    ProductCatalogService,
  ],
  exports: [
    ProfileService,
    CoverageService,
    VerificationService,
    ProductCatalogService,
  ],
})
export class BusinessProfileModule {}
