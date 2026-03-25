import { Module } from '@nestjs/common';
import { CosmeticService } from './cosmetic.service';
import { CosmeticController } from './cosmetic.controller';
import { PremiumModule } from '../premium/premium.module';

@Module({
  imports: [PremiumModule],
  providers: [CosmeticService],
  controllers: [CosmeticController],
  exports: [CosmeticService],
})
export class CosmeticModule {}
