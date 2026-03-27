import { Module } from '@nestjs/common';
import { PremiumService } from './premium.service';
import { PremiumController } from './premium.controller';
import { ProductSyncService } from './product-sync.service';
import { EntitlementService } from './entitlement.service';
import { BoostExpiryService } from './boost-expiry.service';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [RealtimeModule],
  providers: [PremiumService, ProductSyncService, EntitlementService, BoostExpiryService],
  controllers: [PremiumController],
  exports: [PremiumService, ProductSyncService, EntitlementService],
})
export class PremiumModule {}
