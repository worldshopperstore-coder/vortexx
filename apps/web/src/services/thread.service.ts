import { api } from './api';

export interface IThread {
  id: string;
  channelId: string;
  parentMessageId: string | null;
  name: string;
  messageCount: number;
  isLocked: boolean;
  isArchived: boolean;
  archivedAt: string | null;
  autoArchiveMins: number;
  createdAt: string;
  creator: {
    id: string;
    username: string;
    displayName: string | null;
    avatarKey: string | null;
  };
}

export const threadService = {
  async getThreads(channelId: string, includeArchived = false) {
    const { data } = await api.get(`/channels/${channelId}/threads`, {
      params: includeArchived ? { includeArchived: 'true' } : undefined,
    });
    return data as IThread[];
  },

  async createThread(channelId: string, payload: { name: string; parentMessageId?: string; content?: string }) {
    const { data } = await api.post(`/channels/${channelId}/threads`, payload);
    return data as IThread;
  },

  async getThread(threadId: string) {
    const { data } = await api.get(`/threads/${threadId}`);
    return data as IThread;
  },

  async updateThread(threadId: string, payload: { name?: string; isLocked?: boolean; autoArchiveMins?: number }) {
    const { data } = await api.patch(`/threads/${threadId}`, payload);
    return data as IThread;
  },

  async archiveThread(threadId: string) {
    const { data } = await api.post(`/threads/${threadId}/archive`);
    return data as IThread;
  },

  async deleteThread(threadId: string) {
    await api.delete(`/threads/${threadId}`);
  },

  async getThreadMessages(threadId: string, params?: { limit?: number; before?: string }) {
    const { data } = await api.get(`/threads/${threadId}/messages`, { params });
    return data as { messages: any[]; hasMore: boolean };
  },

  async sendThreadMessage(threadId: string, content: string) {
    const { data } = await api.post(`/threads/${threadId}/messages`, { content });
    return data;
  },
};
