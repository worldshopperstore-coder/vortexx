import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { VoiceGateway } from './voice.gateway';

@Module({
  imports: [JwtModule.register({})],
  providers: [VoiceGateway],
  exports: [VoiceGateway],
})
export class VoiceModule {}
