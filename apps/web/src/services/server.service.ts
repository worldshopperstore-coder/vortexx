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
    const { data } = await api.get('/servers/@me');
    return data;
  },

  async getServer(serverId: string) {
    const { data } = await api.get(`/servers/${serverId}`);
    return data;
  },

async createServer(payload: CreateServerPayload, iconFile?: File) {
    // Step 1: Create server with JSON body (only name + description accepted by backend)
    const body: Record<string, unknown> = { name: payload.name };
    if (payload.description) body.description = payload.description;
    const { data } = await api.post('/servers', body);
    const server = data;

    // Step 2: Upload icon separately if provided
    if (iconFile && server?.id) {
      try {
        const form = new FormData();
        form.append('icon', iconFile);
        await api.post(`/servers/${server.id}/icon`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } catch {
        // Server created but icon upload failed — not critical
      }
    }

    return server;
  },

  async updateServer(serverId: string, payload: UpdateServerPayload) {
    const { data } = await api.patch(`/servers/${serverId}`, payload);
    return data;
  },

  async deleteServer(serverId: string) {
    await api.delete(`/servers/${serverId}`);
  },

  async getMembers(serverId: string) {
    const { data } = await api.get(`/servers/${serverId}/members`);
    return data;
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
    const { data } = await api.post(`/servers/${serverId}/invites`, payload);
    return data;
  },

  async joinByInvite(code: string) {
    const { data } = await api.post(`/servers/join/${code}`);
    return data;
  },

  async leaveServer(serverId: string) {
    await api.post(`/servers/${serverId}/leave`);
  },

  async createRole(serverId: string, payload: { name: string; color?: string; permissions?: string }) {
    const { data } = await api.post(`/servers/${serverId}/roles`, payload);
    return data;
  },

  async updateRole(serverId: string, roleId: string, payload: { name?: string; color?: string; permissions?: string; position?: number }) {
    const { data } = await api.patch(`/servers/${serverId}/roles/${roleId}`, payload);
    return data;
  },

  async deleteRole(serverId: string, roleId: string) {
    await api.delete(`/servers/${serverId}/roles/${roleId}`);
  },

  async createChannel(serverId: string, payload: { name: string; type?: string; categoryId?: string; topic?: string }) {
    const { data } = await api.post(`/servers/${serverId}/channels`, payload);
    return data;
  },

  async updateChannel(serverId: string, channelId: string, payload: { name?: string; topic?: string; nsfw?: boolean; slowMode?: number; categoryId?: string; position?: number }) {
    const { data } = await api.patch(`/servers/${serverId}/channels/${channelId}`, payload);
    return data;
  },

  async deleteChannel(serverId: string, channelId: string) {
    await api.delete(`/servers/${serverId}/channels/${channelId}`);
  },

  async createCategory(serverId: string, payload: { name: string }) {
    const { data } = await api.post(`/servers/${serverId}/categories`, payload);
    return data;
  },

  async updateCategory(serverId: string, categoryId: string, payload: { name?: string; position?: number }) {
    const { data } = await api.patch(`/servers/${serverId}/categories/${categoryId}`, payload);
    return data;
  },

  async deleteCategory(serverId: string, categoryId: string) {
    await api.delete(`/servers/${serverId}/categories/${categoryId}`);
  },

  async getInvites(serverId: string) {
    const { data } = await api.get(`/servers/${serverId}/invites`);
    return data;
  },

  async revokeInvite(serverId: string, inviteId: string) {
    await api.delete(`/servers/${serverId}/invites/${inviteId}`);
  },

  async getInvitePreview(code: string) {
    const { data } = await api.get(`/servers/invite-preview/${code}`);
    return data;
  },

  async assignRole(serverId: string, memberId: string, roleId: string) {
    await api.post(`/servers/${serverId}/members/${memberId}/roles/${roleId}`);
  },

  async removeRole(serverId: string, memberId: string, roleId: string) {
    await api.delete(`/servers/${serverId}/members/${memberId}/roles/${roleId}`);
  },

  // ── DISCOVERY ─────────────────────────────────────────────
  async discoverServers(params?: {
    search?: string;
    category?: string;
    sort?: string;
    verification?: string;
    minBoostLevel?: number;
    minMembers?: number;
    page?: number;
    limit?: number;
  }) {
    const { data } = await api.get('/servers/discover', { params });
    return data as {
      items: DiscoverServerItem[];
      total: number;
      page: number;
      limit: number;
      hasMore: boolean;
    };
  },

  async getDiscoverCategories() {
    const { data } = await api.get('/servers/discover/categories');
    return data as Array<{ id: string; name: string }>;
  },

  async joinDiscoveredServer(serverId: string) {
    const { data } = await api.post(`/servers/discover/${serverId}/join`);
    return data as { joined?: boolean; alreadyMember?: boolean; server: { id: string; name: string } };
  },
};

export interface DiscoverServerItem {
  id: string;
  name: string;
  description: string | null;
  iconKey: string | null;
  bannerKey: string | null;
  splashKey: string | null;
  category: string | null;
  tags: string[];
  boostLevel: number;
  boostCount: number;
  verificationStatus: string;
  memberCount: number;
  createdAt: string;
  isMember: boolean;
}
