import { api } from './api';

export interface INotification {
  id: string;
  type: string;
  actorId: string | null;
  title: string;
  body: string;
  linkUrl: string | null;
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  async list(limit = 50) {
    const { data } = await api.get<{ data: INotification[] }>('/notifications', {
      params: { limit },
    });
    return data.data;
  },

  async unreadCount() {
    const { data } = await api.get<{ data: { count: number } }>('/notifications/unread-count');
    return data.data.count;
  },

  async markRead(id: string) {
    await api.patch(`/notifications/${id}/read`);
  },

  async markAllRead() {
    await api.patch('/notifications/read-all');
  },

  async remove(id: string) {
    await api.delete(`/notifications/${id}`);
  },

  async clearAll() {
    await api.delete('/notifications');
  },
};
