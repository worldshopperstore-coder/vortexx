'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { messageService } from '@/services/message.service';
import { useMessageStore, IMessage } from '@/stores/message.store';
import { useAuthStore } from '@/stores/auth.store';
import { useSocket } from './use-socket';

const LIMIT = 50;

export function useMessages(channelId: string) {
  const { addMessage, updateMessage, deleteMessage, setMessages, prependMessages } =
    useMessageStore();
  const currentUserId = useAuthStore((s) => s.user?.id) ?? '';

  const query = useInfiniteQuery({
    queryKey: ['messages', channelId],
    queryFn: async ({ pageParam }: { pageParam?: string }) => {
      return messageService.getMessages(channelId, {
        before: pageParam,
        limit: LIMIT,
      });
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasMore) return undefined;
      const msgs = lastPage.messages;
      return msgs.length > 0 ? msgs[0].id : undefined;
    },
    enabled: !!channelId,
  });

  // Flatten pages into the store on first load and pagination
  useEffect(() => {
    if (!query.data) return;
    const allPages = query.data.pages;
    const allMessages = allPages
      .filter(Boolean)
      .flatMap((p) => p.messages ?? [])
      .filter(Boolean)
      .reverse()
      // deduplicate
      .filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i);

    const hasMore = allPages[allPages.length - 1]?.hasMore ?? false;
    setMessages(channelId, allMessages, hasMore);
  }, [query.data, channelId, setMessages]);

  // Socket subscriptions
  useSocket<IMessage>('message:create', (msg) => {
    if (msg.channelId === channelId) addMessage(channelId, msg);
  });

  useSocket<{ channelId: string; messageId: string; content: string; updatedAt: string }>(
    'message:update',
    (payload) => {
      if (payload.channelId === channelId) {
        updateMessage(channelId, payload.messageId, {
          content: payload.content,
          updatedAt: payload.updatedAt,
        });
      }
    },
  );

  useSocket<{ channelId: string; messageId: string }>('message:delete', (payload) => {
    if (payload.channelId === channelId) deleteMessage(channelId, payload.messageId);
  });

  useSocket<{ channelId: string; messageId: string; reactions: { emoji: string; count: number; userIds: string[] }[] }>(
    'message:reaction:update',
    (payload) => {
      if (payload.channelId === channelId) {
        updateMessage(channelId, payload.messageId, {
          reactions: payload.reactions.map((r) => ({
            emoji: r.emoji,
            count: r.count,
            hasReacted: r.userIds?.includes(currentUserId) ?? false,
          })),
        });
      }
    },
  );

  return {
    messages: useMessageStore((s) => s.messagesByChannel[channelId] ?? []),
    hasMore: useMessageStore((s) => s.hasMoreByChannel[channelId] ?? false),
    isLoading: query.isLoading,
    fetchOlder: query.fetchNextPage,
    isFetchingOlder: query.isFetchingNextPage,
  };
}
