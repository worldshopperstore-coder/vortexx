'use client';

import { useParams } from 'next/navigation';
import { DMList } from '@/components/layout/DMList';
import { ChatPanel } from '@/components/chat/ChatPanel';

export default function DMRoomPage() {
  const { dmId } = useParams<{ dmId: string }>();

  return (
    <>
      <DMList />
      <ChatPanel channelId={dmId} />
    </>
  );
}
