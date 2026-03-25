'use client';

import { use } from 'react';
import { ChannelList } from '@/components/layout/ChannelList';
import { MemberList } from '@/components/layout/MemberList';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { useUIStore } from '@/stores/ui.store';

interface Props {
  params: Promise<{ serverId: string; channelId: string }>;
}

export default function ChannelPage({ params }: Props) {
  const { serverId, channelId } = use(params);
  const showMemberList = useUIStore((s) => s.showMemberList);

  return (
    <>
      {/* Channel list sidebar (240px) */}
      <ChannelList />

      {/* Main chat area */}
      <div className="flex-1 flex overflow-hidden">
        <ChatPanel channelId={channelId} />

        {/* Members sidebar (240px, togglable) */}
        {showMemberList && (
          <MemberList />
        )}
      </div>
    </>
  );
}
