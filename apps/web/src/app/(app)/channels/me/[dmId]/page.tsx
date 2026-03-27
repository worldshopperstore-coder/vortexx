'use client';

import { useParams } from 'next/navigation';
import { DMList } from '@/components/layout/DMList';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { useUIStore } from '@/stores/ui.store';

export default function DMRoomPage() {
  const { dmId } = useParams<{ dmId: string }>();
  const { mobileChannelListOpen, setMobileChannelList } = useUIStore();

  return (
    <>
      {/* Desktop: always visible DM list */}
      <div className="hidden md:flex">
        <DMList />
      </div>

      {/* Mobile: DM list drawer */}
      <MobileDrawer open={mobileChannelListOpen} onClose={() => setMobileChannelList(false)} side="left" width="w-60">
        <DMList />
      </MobileDrawer>

      <div className="flex-1 flex flex-col overflow-hidden">
        <MobileHeader title="DM" showChannelList={false} />
        <div className="flex-1 flex overflow-hidden">
          <ChatPanel channelId={dmId} />
        </div>
      </div>
    </>
  );
}
