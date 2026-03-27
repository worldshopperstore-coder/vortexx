import { Controller, Get, Param, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { VoiceService } from './voice.service';

@Controller('voice')
@UseGuards(JwtAuthGuard)
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  /** GET /voice/channels/:channelId/participants */
  @Get('channels/:channelId/participants')
  async getChannelParticipants(@Param('channelId') channelId: string) {
    const participants = await this.voiceService.getChannelParticipants(channelId);
    return { data: participants };
  }

  /** GET /voice/state/@me */
  @Get('state/@me')
  async getMyVoiceState(@Req() req: any) {
    const state = await this.voiceService.getUserVoiceState(req.user.sub);
    return { data: state };
  }

  /** GET /voice/servers/:serverId/states */
  @Get('servers/:serverId/states')
  async getServerVoiceStates(@Param('serverId') serverId: string) {
    const states = await this.voiceService.getServerVoiceStates(serverId);
    return { data: states };
  }
}
