import { api } from './api';
import type { IMessage } from '@/stores/message.store';

export interface GetMessagesParams {
  before?: string;
  after?: string;
  limit?: number;
}

export const messageService = {
  async getMessages(channelId: string, params: GetMessagesParams = {}) {
    const { data } = await api.get<{ data: { messages: IMessage[]; hasMore: boolean } }>(
      `/channels/${channelId}/messages`,
      { params },
    );
    return data.data;
  },

  async sendMessage(
    channelId: string,
    payload: { content?: string; replyToId?: string },
    files?: File[],
  ) {
    const form = new FormData();
    if (payload.content) form.append('content', payload.content);
    if (payload.replyToId) form.append('replyToId', payload.replyToId);
    files?.forEach((f) => form.append('attachments', f));
    const { data } = await api.post<{ data: IMessage }>(
      `/channels/${channelId}/messages`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return data.data;
  },

  async editMessage(channelId: string, messageId: string, content: string) {
    const { data } = await api.patch<{ data: IMessage }>(
      `/channels/${channelId}/messages/${messageId}`,
      { content },
    );
    return data.data;
  },

  async deleteMessage(channelId: string, messageId: string) {
    await api.delete(`/channels/${channelId}/messages/${messageId}`);
  },

  async addReaction(channelId: string, messageId: string, emoji: string) {
    await api.post(`/channels/${channelId}/messages/${messageId}/reactions`, { emoji });
  },

  async removeReaction(channelId: string, messageId: string, emoji: string) {
    await api.delete(`/channels/${channelId}/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`);
  },

  async getPinnedMessages(channelId: string) {
    const { data } = await api.get<{ data: IMessage[] }>(`/channels/${channelId}/pins`);
    return data.data;
  },

  async pinMessage(channelId: string, messageId: string) {
    await api.post(`/channels/${channelId}/pins/${messageId}`);
  },

  async unpinMessage(channelId: string, messageId: string) {
    await api.delete(`/channels/${channelId}/pins/${messageId}`);
  },

  async searchMessages(channelId: string, query: string) {
    const { data } = await api.get<{ data: IMessage[] }>(`/channels/${channelId}/messages/search`, {
      params: { q: query },
    });
    return data.data;
  },
};
