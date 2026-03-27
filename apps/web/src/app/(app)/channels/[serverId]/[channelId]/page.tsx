'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ChannelList } from '@/components/layout/ChannelList';
import { MemberList } from '@/components/layout/MemberList';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { VoiceRoom } from '@/features/voice/VoiceRoom';
import { useUIStore } from '@/stores/ui.store';
import { api } from '@/services/api';

export default function ChannelPage() {
  const { serverId, channelId } = useParams<{ serverId: string; channelId: string }>();
  const showMemberList = useUIStore((s) => s.showMemberList);
  const { mobileChannelListOpen, setMobileChannelList, closeMobileOverlays } = useUIStore();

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
      {/* Desktop: always visible channel list */}
      <div className="hidden md:flex">
        <ChannelList />
      </div>

      {/* Mobile: channel list drawer */}
      <MobileDrawer open={mobileChannelListOpen} onClose={() => setMobileChannelList(false)} side="left" width="w-60">
        <ChannelList />
      </MobileDrawer>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <MobileHeader title={channel?.name ? `#${channel.name}` : undefined} showChannelList showMemberToggle={!isVoice} />

        <div className="flex-1 flex overflow-hidden">
          {isVoice ? (
            <VoiceRoom channelId={channelId} channelName={channel?.name ?? ''} />
          ) : (
            <ChatPanel channelId={channelId} serverId={serverId} />
          )}

          {/* Desktop member list */}
          {showMemberList && (
            <div className="hidden md:flex">
              <MemberList />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
