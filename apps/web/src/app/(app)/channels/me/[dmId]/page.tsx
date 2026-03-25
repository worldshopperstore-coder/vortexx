'use client';

import { use } from 'react';
import { DMList } from '@/components/layout/DMList';
import { ChatPanel } from '@/components/chat/ChatPanel';

interface Props {
  params: Promise<{ dmId: string }>;
}

export default function DMRoomPage({ params }: Props) {
  const { dmId } = use(params);

  return (
    <>
      <DMList />
      <ChatPanel channelId={dmId} />
    </>
  );
}
