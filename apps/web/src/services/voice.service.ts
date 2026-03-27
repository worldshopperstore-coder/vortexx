import { api } from './api';

export interface IVoiceParticipantREST {
  userId: string;
  isMuted: boolean;
  isDeafened: boolean;
  isStreaming: boolean;
  isVideoOn: boolean;
  joinedAt: string;
  user: {
    id: string;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
    status: string;
  };
}

export const voiceService = {
  async getChannelParticipants(channelId: string): Promise<IVoiceParticipantREST[]> {
    const { data } = await api.get(`/voice/channels/${channelId}/participants`);
    return data;
  },

  async getMyVoiceState() {
    const { data } = await api.get('/voice/state/@me');
    return data;
  },

  async getServerVoiceStates(serverId: string): Promise<Record<string, IVoiceParticipantREST[]>> {
    const { data } = await api.get(`/voice/servers/${serverId}/states`);
    return data;
  },
};
