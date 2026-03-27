import { create } from 'zustand';

export interface IMessage {
  id: string;
  content: string;
  authorId: string;
  channelId: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  isPinned: boolean;
  replyToId: string | null;
  attachments: { id: string; url: string; filename: string; size: number; mimeType: string }[];
  reactions: { emoji: string; count: number; hasReacted: boolean }[];
  author: {
    id: string;
    username: string;
    tag: string;
    avatarKey: string | null;
    premiumTier: number;
    badges?: string;
    isVerified?: boolean;
    level?: number;
  };
}

interface MessageState {
  messagesByChannel: Record<string, IMessage[]>;
  hasMoreByChannel: Record<string, boolean>;

  setMessages: (channelId: string, messages: IMessage[], hasMore?: boolean) => void;
  prependMessages: (channelId: string, messages: IMessage[], hasMore?: boolean) => void;
  addMessage: (channelId: string, message: IMessage) => void;
  updateMessage: (channelId: string, messageId: string, updates: Partial<IMessage>) => void;
  deleteMessage: (channelId: string, messageId: string) => void;
  clearChannel: (channelId: string) => void;
}

export const useMessageStore = create<MessageState>((set) => ({
  messagesByChannel: {},
  hasMoreByChannel: {},

  setMessages: (channelId, messages, hasMore = false) =>
    set((s) => ({
      messagesByChannel: { ...s.messagesByChannel, [channelId]: messages },
      hasMoreByChannel: { ...s.hasMoreByChannel, [channelId]: hasMore },
    })),

  prependMessages: (channelId, messages, hasMore = false) =>
    set((s) => ({
      messagesByChannel: {
        ...s.messagesByChannel,
        [channelId]: [...messages, ...(s.messagesByChannel[channelId] ?? [])],
      },
      hasMoreByChannel: { ...s.hasMoreByChannel, [channelId]: hasMore },
    })),

  addMessage: (channelId, message) =>
    set((s) => ({
      messagesByChannel: {
        ...s.messagesByChannel,
        [channelId]: [...(s.messagesByChannel[channelId] ?? []), message],
      },
    })),

  updateMessage: (channelId, messageId, updates) =>
    set((s) => ({
      messagesByChannel: {
        ...s.messagesByChannel,
        [channelId]: (s.messagesByChannel[channelId] ?? []).map((m) =>
          m.id === messageId ? { ...m, ...updates } : m,
        ),
      },
    })),

  deleteMessage: (channelId, messageId) =>
    set((s) => ({
      messagesByChannel: {
        ...s.messagesByChannel,
        [channelId]: (s.messagesByChannel[channelId] ?? []).map((m) =>
          m.id === messageId ? { ...m, isDeleted: true, content: '' } : m,
        ),
      },
    })),

  clearChannel: (channelId) =>
    set((s) => {
      const msgs = { ...s.messagesByChannel };
      const more = { ...s.hasMoreByChannel };
      delete msgs[channelId];
      delete more[channelId];
      return { messagesByChannel: msgs, hasMoreByChannel: more };
    }),
}));
