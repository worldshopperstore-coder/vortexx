import { Module } from '@nestjs/common';
import { DmService } from './dm.service';
import { DmController } from './dm.controller';
import { RealtimeModule } from '../realtime/realtime.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [RealtimeModule, StorageModule],
  providers: [DmService],
  controllers: [DmController],
  exports: [DmService],
})
export class DmModule {}
