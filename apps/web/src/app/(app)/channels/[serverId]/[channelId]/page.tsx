'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ChannelList } from '@/components/layout/ChannelList';
import { MemberList } from '@/components/layout/MemberList';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { VoiceRoom } from '@/features/voice/VoiceRoom';
import { useUIStore } from '@/stores/ui.store';
import { api } from '@/services/api';

export default function ChannelPage() {
  const { serverId, channelId } = useParams<{ serverId: string; channelId: string }>();
  const showMemberList = useUIStore((s) => s.showMemberList);

  const { data: channel } = useQuery({
    queryKey: ['channel-type', channelId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}`);
      const ch = (data.channels ?? []).find((c: any) => c.id === channelId);
      return ch ?? { type: 'TEXT', name: '' };
    },
    enabled: !!channelId && !!serverId,
    staleTime: 60_000,
  });

  const isVoice = channel?.type === 'VOICE';

  return (
    <>
      <ChannelList />

      <div className="flex-1 flex overflow-hidden">
        {isVoice ? (
          <VoiceRoom channelId={channelId} channelName={channel?.name ?? ''} />
        ) : (
          <ChatPanel channelId={channelId} serverId={serverId} />
        )}

        {showMemberList && <MemberList />}
      </div>
    </>
  );
}
