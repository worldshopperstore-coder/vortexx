import { api } from './api';

// Backend ResponseInterceptor wraps responses in { data: payload }
// Axios also wraps in { data: ... }, so actual payload = res.data.data
function unwrap(axiosRes: any) {
  const body = axiosRes?.data;
  // If backend wrapped in { data: ... }, unwrap it
  if (body && typeof body === 'object' && 'data' in body) {
    return body.data;
  }
  return body;
}

export const adminService = {
  getDashboardStats: async () => {
    const res = await api.get('/admin/dashboard');
    return unwrap(res);
  },

  getRecentReports: async (limit = 10) => {
    const res = await api.get('/admin/reports/recent', { params: { limit } });
    return unwrap(res);
  },

  getRecentUsers: async (limit = 10) => {
    const res = await api.get('/admin/users/recent', { params: { limit } });
    return unwrap(res);
  },

  // ── User Management ──────────────────────────────────────────────────

  getUsers: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    premiumTier?: string;
    status?: string;
  }) => {
    const res = await api.get('/admin/users', { params });
    return unwrap(res);
  },

  getUserDetail: async (userId: string) => {
    const res = await api.get(`/admin/users/${userId}`);
    return unwrap(res);
  },

  updateUserRole: async (userId: string, role: string) => {
    const res = await api.patch(`/admin/users/${userId}/role`, { role });
    return unwrap(res);
  },

  toggleUserDisabled: async (userId: string, disabled: boolean) => {
    const res = await api.patch(`/admin/users/${userId}/disable`, { disabled });
    return unwrap(res);
  },

  // ── Server Management ────────────────────────────────────────────────

  getServers: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const res = await api.get('/admin/servers', { params });
    return unwrap(res);
  },

  getServerDetail: async (serverId: string) => {
    const res = await api.get(`/admin/servers/${serverId}`);
    return unwrap(res);
  },

  // ── Report Management ────────────────────────────────────────────────

  getReports: async (params: {
    page?: number;
    limit?: number;
    status?: string;
    targetType?: string;
  }) => {
    const res = await api.get('/admin/reports', { params });
    return unwrap(res);
  },

  updateReportStatus: async (reportId: string, status: string) => {
    const res = await api.patch(`/admin/reports/${reportId}`, { status });
    return unwrap(res);
  },

  // ── Audit Logs ──────────────────────────────────────────────────────

  getAuditLogs: async (params?: {
    page?: number; limit?: number;
    serverId?: string; actorId?: string; action?: string;
  }) => {
    const res = await api.get('/admin/audit-logs', { params });
    return unwrap(res);
  },

  // ── Content Moderation ──────────────────────────────────────────────

  searchMessages: async (params?: {
    page?: number; limit?: number;
    authorId?: string; channelId?: string; serverId?: string;
    query?: string; hasAttachment?: boolean;
  }) => {
    const res = await api.get('/admin/content/messages', { params });
    return unwrap(res);
  },

  deleteMessage: async (messageId: string, reason?: string) => {
    const res = await api.delete(`/admin/content/messages/${messageId}`, {
      data: { reason },
    });
    return unwrap(res);
  },

  bulkDeleteMessages: async (messageIds: string[], reason?: string) => {
    const res = await api.post('/admin/content/messages/bulk-delete', {
      messageIds,
      reason,
    });
    return unwrap(res);
  },

  purgeUserMessages: async (userId: string, serverId?: string, reason?: string) => {
    const res = await api.post('/admin/content/messages/purge-user', {
      userId,
      serverId,
      reason,
    });
    return unwrap(res);
  },

  // ── Report Queue ────────────────────────────────────────────────────

  getReportQueue: async (params?: {
    page?: number; limit?: number;
    status?: string; priority?: string;
    targetType?: string; assignedToId?: string;
    sortBy?: string; sortOrder?: string;
  }) => {
    const res = await api.get('/admin/report-queue', { params });
    return unwrap(res);
  },

  getReportQueueStats: async () => {
    const res = await api.get('/admin/report-queue/stats');
    return unwrap(res);
  },

  getStaffMembers: async () => {
    const res = await api.get('/admin/report-queue/staff');
    return unwrap(res);
  },

  getTimedOutReports: async () => {
    const res = await api.get('/admin/report-queue/timed-out');
    return unwrap(res);
  },

  getReportDetail: async (reportId: string) => {
    const res = await api.get(`/admin/report-queue/${reportId}`);
    return unwrap(res);
  },

  assignReport: async (reportId: string, assigneeId: string) => {
    const res = await api.patch(`/admin/report-queue/${reportId}/assign`, { assigneeId });
    return unwrap(res);
  },

  unassignReport: async (reportId: string) => {
    const res = await api.patch(`/admin/report-queue/${reportId}/unassign`, {});
    return unwrap(res);
  },

  updateReportPriority: async (reportId: string, priority: string) => {
    const res = await api.patch(`/admin/report-queue/${reportId}/priority`, { priority });
    return unwrap(res);
  },

  resolveReport: async (reportId: string, status: string, notes: string | null) => {
    const res = await api.patch(`/admin/report-queue/${reportId}/resolve`, { status, notes });
    return unwrap(res);
  },

  updateReportNotes: async (reportId: string, notes: string) => {
    const res = await api.patch(`/admin/report-queue/${reportId}/notes`, { notes });
    return unwrap(res);
  },

  // ── Moderation Actions ──────────────────────────────────────────────

  createModerationAction: async (data: {
    targetId: string;
    type: string;
    reason: string;
    duration?: number;
    reportId?: string;
    notes?: string;
  }) => {
    const res = await api.post('/admin/moderation/actions', data);
    return unwrap(res);
  },

  revokeModerationAction: async (actionId: string, reason: string) => {
    const res = await api.patch(`/admin/moderation/actions/${actionId}/revoke`, { reason });
    return unwrap(res);
  },

  getModerationActions: async (params: {
    page?: number;
    limit?: number;
    targetId?: string;
    actorId?: string;
    type?: string;
    isActive?: string;
    sortBy?: string;
    sortOrder?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => {
    const res = await api.get('/admin/moderation/actions', { params });
    return unwrap(res);
  },

  getUserModerationActions: async (userId: string) => {
    const res = await api.get(`/admin/moderation/users/${userId}/actions`);
    return unwrap(res);
  },

  getUserModerationHistory: async (userId: string) => {
    const res = await api.get(`/admin/moderation/users/${userId}/history`);
    return unwrap(res);
  },

  getModerationActionDetail: async (actionId: string) => {
    const res = await api.get(`/admin/moderation/actions/${actionId}`);
    return unwrap(res);
  },

  getModerationStats: async () => {
    const res = await api.get('/admin/moderation/stats');
    return unwrap(res);
  },

  // ── Appeals ─────────────────────────────────────────────────────────

  getAppeals: async (params: {
    page?: number;
    limit?: number;
    status?: string;
    userId?: string;
    sortOrder?: string;
  }) => {
    const res = await api.get('/admin/appeals', { params });
    return unwrap(res);
  },

  getAppealStats: async () => {
    const res = await api.get('/admin/appeals/stats');
    return unwrap(res);
  },

  getAppealDetail: async (appealId: string) => {
    const res = await api.get(`/admin/appeals/${appealId}`);
    return unwrap(res);
  },

  reviewAppeal: async (appealId: string, status: 'APPROVED' | 'DENIED', reviewNotes?: string) => {
    const res = await api.patch(`/admin/appeals/${appealId}/review`, { status, reviewNotes });
    return unwrap(res);
  },
};
