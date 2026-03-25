import { Module } from '@nestjs/common';
import { PremiumService } from './premium.service';
import { PremiumController } from './premium.controller';
import { ProductSyncService } from './product-sync.service';
import { EntitlementService } from './entitlement.service';

@Module({
  providers: [PremiumService, ProductSyncService, EntitlementService],
  controllers: [PremiumController],
  exports: [PremiumService, ProductSyncService, EntitlementService],
})
export class PremiumModule {}
