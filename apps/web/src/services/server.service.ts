import { api } from './api';

export interface CreateServerPayload {
  name: string;
  isPublic?: boolean;
  description?: string;
}

export interface UpdateServerPayload {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export const serverService = {
  async getMyServers() {
    const { data } = await api.get<{ data: unknown[] }>('/servers/@me');
    return data.data;
  },

  async getServer(serverId: string) {
    const { data } = await api.get<{ data: unknown }>(`/servers/${serverId}`);
    return data.data;
  },

  async createServer(payload: CreateServerPayload, iconFile?: File) {
    const form = new FormData();
    form.append('name', payload.name);
    if (payload.isPublic !== undefined) form.append('isPublic', String(payload.isPublic));
    if (payload.description) form.append('description', payload.description);
    if (iconFile) form.append('icon', iconFile);
    const { data } = await api.post<{ data: unknown }>('/servers', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  async updateServer(serverId: string, payload: UpdateServerPayload) {
    const { data } = await api.patch<{ data: unknown }>(`/servers/${serverId}`, payload);
    return data.data;
  },

  async deleteServer(serverId: string) {
    await api.delete(`/servers/${serverId}`);
  },

  async getMembers(serverId: string) {
    const { data } = await api.get<{ data: unknown[] }>(`/servers/${serverId}/members`);
    return data.data;
  },

  async kickMember(serverId: string, userId: string) {
    await api.delete(`/servers/${serverId}/members/${userId}`);
  },

  async banMember(serverId: string, userId: string, reason?: string) {
    await api.post(`/servers/${serverId}/bans/${userId}`, { reason });
  },

  async unbanMember(serverId: string, userId: string) {
    await api.delete(`/servers/${serverId}/bans/${userId}`);
  },

  async createInvite(serverId: string, payload: { maxUses?: number; maxAge?: number; temporary?: boolean }) {
    const { data } = await api.post<{ data: { code: string } }>(`/servers/${serverId}/invites`, payload);
    return data.data;
  },

  async joinByInvite(code: string) {
    const { data } = await api.post<{ data: unknown }>(`/servers/join/${code}`);
    return data.data;
  },

  async leaveServer(serverId: string) {
    await api.post(`/servers/${serverId}/leave`);
  },

  async createRole(serverId: string, payload: { name: string; color?: string; permissions?: string }) {
    const { data } = await api.post<{ data: unknown }>(`/servers/${serverId}/roles`, payload);
    return data.data;
  },

  async updateRole(serverId: string, roleId: string, payload: { name?: string; color?: string; permissions?: string; position?: number }) {
    const { data } = await api.patch<{ data: unknown }>(`/servers/${serverId}/roles/${roleId}`, payload);
    return data.data;
  },

  async deleteRole(serverId: string, roleId: string) {
    await api.delete(`/servers/${serverId}/roles/${roleId}`);
  },

  async createChannel(serverId: string, payload: { name: string; type?: string; categoryId?: string; topic?: string }) {
    const { data } = await api.post<{ data: unknown }>(`/servers/${serverId}/channels`, payload);
    return data.data;
  },
};
