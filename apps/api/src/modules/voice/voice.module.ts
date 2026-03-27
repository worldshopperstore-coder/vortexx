import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { VoiceGateway } from './voice.gateway';
import { VoiceService } from './voice.service';
import { VoiceController } from './voice.controller';

@Module({
  imports: [JwtModule.register({})],
  controllers: [VoiceController],
  providers: [VoiceGateway, VoiceService],
  exports: [VoiceGateway, VoiceService],
})
export class VoiceModule {}
