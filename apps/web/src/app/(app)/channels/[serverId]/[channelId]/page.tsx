'use client';

import { useParams } from 'next/navigation';
import { ChannelList } from '@/components/layout/ChannelList';
import { MemberList } from '@/components/layout/MemberList';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { useUIStore } from '@/stores/ui.store';

export default function ChannelPage() {
  const { serverId, channelId } = useParams<{ serverId: string; channelId: string }>();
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
