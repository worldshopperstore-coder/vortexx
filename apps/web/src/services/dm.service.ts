import { api } from './api';

export interface DMRoom {
  id: string;
  type: 'DIRECT' | 'GROUP';
  name: string | null;
  iconKey: string | null;
  createdAt: string;
  members: {
    userId: string;
    lastReadAt: string | null;
    isHidden: boolean;
    user: {
      id: string;
      username: string;
      displayName: string | null;
      avatarKey: string | null;
      status?: string;
    };
  }[];
}

export const dmService = {
  async getRooms() {
    const { data } = await api.get('/dm');
    return data as DMRoom[];
  },

  async openDM(targetId: string) {
    const { data } = await api.post(`/dm/@me/${targetId}`);
    return data as DMRoom;
  },

  async createGroupDM(memberIds: string[], name?: string) {
    const { data } = await api.post('/dm/group', { memberIds, name });
    return data as DMRoom;
  },

  async getMessages(roomId: string, params?: { limit?: number; before?: string }) {
    const { data } = await api.get(`/dm/${roomId}/messages`, { params });
    return data as { messages: any[]; hasMore: boolean };
  },

  async sendMessage(roomId: string, content: string, files?: File[]) {
    if (files?.length) {
      const form = new FormData();
      form.append('content', content);
      files.forEach((f) => form.append('files', f));
      const { data } = await api.post(`/dm/${roomId}/messages`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    }
    const { data } = await api.post(`/dm/${roomId}/messages`, { content });
    return data;
  },

  async editMessage(roomId: string, messageId: string, content: string) {
    const { data } = await api.patch(`/dm/${roomId}/messages/${messageId}`, { content });
    return data;
  },

  async deleteMessage(roomId: string, messageId: string) {
    await api.delete(`/dm/${roomId}/messages/${messageId}`);
  },

  // Group DM management
  async addMember(roomId: string, targetId: string) {
    const { data } = await api.post(`/dm/${roomId}/members/${targetId}`);
    return data;
  },

  async removeMember(roomId: string, targetId: string) {
    await api.delete(`/dm/${roomId}/members/${targetId}`);
  },

  async updateGroupName(roomId: string, name: string) {
    const { data } = await api.patch(`/dm/${roomId}`, { name });
    return data;
  },

  async leaveGroup(roomId: string) {
    await api.post(`/dm/${roomId}/leave`);
  },

  // Read status
  async markRead(roomId: string) {
    await api.post(`/dm/${roomId}/read`);
  },

  async closeRoom(roomId: string) {
    await api.delete(`/dm/${roomId}`);
  },
};
