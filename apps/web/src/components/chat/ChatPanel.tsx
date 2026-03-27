'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { Hash, Pin, Search, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMessages } from '@/hooks/use-messages';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { MessageItem } from './MessageItem';
import { MessageInput } from './MessageInput';
import { PinsPanel } from './PinsPanel';
import { SearchPanel } from './SearchPanel';
import { ThreadPanel } from './ThreadPanel';
import { socketService } from '@/services/socket.service';

interface ChatPanelProps {
  channelId: string;
  serverId?: string;
  channelName?: string;
  channelTopic?: string;
}

function TypingIndicator({ channelId }: { channelId: string }) {
  const typingUsers = useUIStore((s) => s.typingUsers[channelId] ?? []);
  if (!typingUsers.length) return null;

  const text =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing...`
      : typingUsers.length <= 3
        ? `${typingUsers.join(', ')} are typing...`
        : 'Several people are typing...';

  return (
    <p className="absolute bottom-[72px] left-4 right-4 text-xs text-zinc-400 pointer-events-none">
      <span className="flex items-center gap-1.5">
        <span className="flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
        {text}
      </span>
    </p>
  );
}

export function ChatPanel({ channelId, serverId, channelName, channelTopic }: ChatPanelProps) {
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const { messages, isLoading, fetchOlder, isFetchingOlder, hasMore } = useMessages(channelId);
  const currentUser = useAuthStore((s) => s.user);
  const showPinsPanel = useUIStore((s) => s.showPinsPanel);
  const showSearchPanel = useUIStore((s) => s.showSearchPanel);
  const togglePinsPanel = useUIStore((s) => s.togglePinsPanel);
  const toggleSearchPanel = useUIStore((s) => s.toggleSearchPanel);
  const [showThreads, setShowThreads] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  // Join channel socket room
  useEffect(() => {
    if (!channelId) return;
    socketService.joinChannel(channelId);
    return () => socketService.leaveChannel(channelId);
  }, [channelId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (!messages.length) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg?.authorId === currentUser?.id) {
      virtuosoRef.current?.scrollToIndex({ index: messages.length - 1, behavior: 'smooth' });
    }
  }, [messages.length, currentUser?.id]);

  const handleTopReached = useCallback(() => {
    if (hasMore && !isFetchingOlder) fetchOlder();
  }, [hasMore, isFetchingOlder, fetchOlder]);

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0">
    <div className="flex flex-1 flex-col bg-surface-700 relative min-h-0">
      {/* Channel header */}
      <div className="flex h-12 flex-shrink-0 items-center gap-2 border-b border-surface-600 px-4 shadow-sm">
        <Hash size={20} className="text-zinc-400 flex-shrink-0" />
        <span className="font-semibold text-white">{channelName}</span>
        {channelTopic && (
          <>
            <div className="h-4 w-px bg-surface-500" />
            <span className="truncate text-sm text-zinc-400">{channelTopic}</span>
          </>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={toggleSearchPanel}
            className={cn(
              'p-1.5 transition-colors',
              showSearchPanel ? 'text-white' : 'text-zinc-400 hover:text-white',
            )}
            title="Search Messages"
          >
            <Search size={18} />
          </button>
          <button
            onClick={() => { setShowThreads(!showThreads); setActiveThreadId(null); }}
            className={cn(
              'p-1.5 transition-colors',
              showThreads ? 'text-white' : 'text-zinc-400 hover:text-white',
            )}
            title="Threads"
          >
            <MessageSquare size={18} />
          </button>
          <button
            onClick={togglePinsPanel}
            className={cn(
              'p-1.5 transition-colors',
              showPinsPanel ? 'text-white' : 'text-zinc-400 hover:text-white',
            )}
            title="Pinned Messages"
          >
            <Pin size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-zinc-500">
            <Hash size={48} className="opacity-30" />
            <p className="text-lg font-semibold text-white">Welcome to #{channelName}!</p>
            <p className="text-sm">This is the start of the #{channelName} channel.</p>
          </div>
        ) : (
          <Virtuoso
            ref={virtuosoRef}
            className="h-full"
            data={messages}
            initialTopMostItemIndex={messages.length - 1}
            atTopThreshold={200}
            atTopStateChange={(atTop) => {
              if (atTop) handleTopReached();
            }}
            itemContent={(_, message) => (
              <MessageItem
                key={message.id}
                message={message}
                isOwn={message.authorId === currentUser?.id}
              />
            )}
            followOutput="smooth"
            components={{
              Header: () =>
                isFetchingOlder ? (
                  <div className="flex justify-center py-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                  </div>
                ) : null,
            }}
          />
        )}
      </div>

      {/* Typing indicator */}
      <TypingIndicator channelId={channelId} />

      {/* Message input */}
      <MessageInput channelId={channelId} channelName={channelName} serverId={serverId} />
    </div>

    {/* Side panels */}
    {showPinsPanel && <PinsPanel channelId={channelId} />}
    {showSearchPanel && <SearchPanel channelId={channelId} />}
    {showThreads && (
      <ThreadPanel
        channelId={channelId}
        threadId={activeThreadId}
        onClose={() => { setShowThreads(false); setActiveThreadId(null); }}
        onSelectThread={(id) => setActiveThreadId(id || null)}
      />
    )}
    </div>
  );
}
