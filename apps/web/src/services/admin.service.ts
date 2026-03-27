import { api } from './api';

// api.ts response interceptor already auto-unwraps { data: payload }
function unwrap(axiosRes: any) {
  return axiosRes?.data;
}

export const adminService = {
  getDashboardStats: async () => {
    const res = await api.get('/admin/dashboard');
    return unwrap(res);
  },

  getExtendedKpi: async () => {
    const res = await api.get('/admin/dashboard/kpi');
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

  updateServerVerification: async (serverId: string, status: string) => {
    const res = await api.patch(`/admin/servers/${serverId}/verification`, { status });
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

  // ── Verification Requests ───────────────────────────────────────────

  getVerificationRequests: async (params: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
    search?: string;
    sortOrder?: string;
  }) => {
    const res = await api.get('/admin/verification-requests', { params });
    return unwrap(res);
  },

  getVerificationStats: async () => {
    const res = await api.get('/admin/verification-requests/stats');
    return unwrap(res);
  },

  getVerificationDetail: async (requestId: string) => {
    const res = await api.get(`/admin/verification-requests/${requestId}`);
    return unwrap(res);
  },

  createVerificationRequest: async (data: {
    userId?: string;
    serverId?: string;
    type: string;
    reason: string;
    evidence?: string;
  }) => {
    const res = await api.post('/admin/verification-requests', data);
    return unwrap(res);
  },

  reviewVerificationRequest: async (requestId: string, status: 'APPROVED' | 'DENIED', reviewNotes?: string) => {
    const res = await api.patch(`/admin/verification-requests/${requestId}/review`, { status, reviewNotes });
    return unwrap(res);
  },

  withdrawVerificationRequest: async (requestId: string) => {
    const res = await api.patch(`/admin/verification-requests/${requestId}/withdraw`, {});
    return unwrap(res);
  },

  // Badge management
  getUserBadges: async (userId: string) => {
    const res = await api.get(`/admin/users/${userId}/badges`);
    return unwrap(res);
  },

  addBadge: async (userId: string, badge: string) => {
    const res = await api.post(`/admin/users/${userId}/badges`, { badge });
    return unwrap(res);
  },

  removeBadge: async (userId: string, badge: string) => {
    const res = await api.delete(`/admin/users/${userId}/badges/${badge}`);
    return unwrap(res);
  },

  // Link Moderation
  getLinkModerationStats: async () => {
    const res = await api.get('/admin/link-moderation/stats');
    return unwrap(res);
  },

  getDomainRules: async (params?: { page?: number; limit?: number; action?: string; search?: string }) => {
    const res = await api.get('/admin/link-moderation/domain-rules', { params });
    return unwrap(res);
  },

  addDomainRule: async (data: { domain: string; action: string; reason?: string }) => {
    const res = await api.post('/admin/link-moderation/domain-rules', data);
    return unwrap(res);
  },

  updateDomainRule: async (id: string, data: { action?: string; reason?: string }) => {
    const res = await api.patch(`/admin/link-moderation/domain-rules/${id}`, data);
    return unwrap(res);
  },

  deleteDomainRule: async (id: string) => {
    const res = await api.delete(`/admin/link-moderation/domain-rules/${id}`);
    return unwrap(res);
  },

  getLinkReports: async (params?: { page?: number; limit?: number; status?: string }) => {
    const res = await api.get('/admin/link-moderation/reports', { params });
    return unwrap(res);
  },

  createLinkReport: async (data: { targetUserId: string; platform: string; url: string; reason: string }) => {
    const res = await api.post('/admin/link-moderation/reports', data);
    return unwrap(res);
  },

  reviewLinkReport: async (id: string, data: { status: string; reviewNotes?: string }) => {
    const res = await api.patch(`/admin/link-moderation/reports/${id}/review`, data);
    return unwrap(res);
  },

  // Content Review Queue
  getContentReviewStats: async () => {
    const res = await api.get('/admin/content-review/stats');
    return unwrap(res);
  },

  getContentReviewQueue: async (params?: { page?: number; limit?: number; status?: string; type?: string; priority?: string; assignedToId?: string }) => {
    const res = await api.get('/admin/content-review', { params });
    return unwrap(res);
  },

  getContentReviewDetail: async (id: string) => {
    const res = await api.get(`/admin/content-review/${id}`);
    return unwrap(res);
  },

  createContentReview: async (data: { type: string; targetUserId?: string; targetServerId?: string; contentUrl?: string; contentText?: string; reportId?: string; priority?: string }) => {
    const res = await api.post('/admin/content-review', data);
    return unwrap(res);
  },

  assignContentReview: async (id: string) => {
    const res = await api.patch(`/admin/content-review/${id}/assign`, {});
    return unwrap(res);
  },

  unassignContentReview: async (id: string) => {
    const res = await api.patch(`/admin/content-review/${id}/unassign`, {});
    return unwrap(res);
  },

  reviewContent: async (id: string, data: { status: string; reviewNotes?: string }) => {
    const res = await api.patch(`/admin/content-review/${id}/review`, data);
    return unwrap(res);
  },

  updateContentReviewPriority: async (id: string, priority: string) => {
    const res = await api.patch(`/admin/content-review/${id}/priority`, { priority });
    return unwrap(res);
  },

  // Abuse / Security Panel
  getAbuseStats: async () => {
    const res = await api.get('/admin/abuse/stats');
    return unwrap(res);
  },

  getAbuseIncidents: async (params?: { page?: number; limit?: number; status?: string; type?: string; severity?: string; assignedToId?: string }) => {
    const res = await api.get('/admin/abuse/incidents', { params });
    return unwrap(res);
  },

  getAbuseIncident: async (id: string) => {
    const res = await api.get(`/admin/abuse/incidents/${id}`);
    return unwrap(res);
  },

  createAbuseIncident: async (data: { type: string; severity?: string; title: string; description?: string; relatedUserIds?: string[]; relatedIPs?: string[] }) => {
    const res = await api.post('/admin/abuse/incidents', data);
    return unwrap(res);
  },

  assignAbuseIncident: async (id: string) => {
    const res = await api.patch(`/admin/abuse/incidents/${id}/assign`, {});
    return unwrap(res);
  },

  resolveAbuseIncident: async (id: string, data: { status: string; resolvedNotes?: string }) => {
    const res = await api.patch(`/admin/abuse/incidents/${id}/resolve`, data);
    return unwrap(res);
  },

  updateAbuseSeverity: async (id: string, severity: string) => {
    const res = await api.patch(`/admin/abuse/incidents/${id}/severity`, { severity });
    return unwrap(res);
  },

  getIPRules: async (params?: { page?: number; limit?: number; action?: string; search?: string }) => {
    const res = await api.get('/admin/abuse/ip-rules', { params });
    return unwrap(res);
  },

  addIPRule: async (data: { ipAddress: string; action: string; reason?: string; expiresAt?: string }) => {
    const res = await api.post('/admin/abuse/ip-rules', data);
    return unwrap(res);
  },

  updateIPRule: async (id: string, data: { action?: string; reason?: string; expiresAt?: string | null }) => {
    const res = await api.patch(`/admin/abuse/ip-rules/${id}`, data);
    return unwrap(res);
  },

  deleteIPRule: async (id: string) => {
    const res = await api.delete(`/admin/abuse/ip-rules/${id}`);
    return unwrap(res);
  },

  // ── Internal Notes ──────────────────────────────────────────────────

  getInternalNotes: async (targetType: string, targetId: string, params?: { page?: number; limit?: number }) => {
    const res = await api.get(`/admin/notes/${targetType}/${targetId}`, { params });
    return unwrap(res);
  },

  createInternalNote: async (targetType: string, targetId: string, content: string) => {
    const res = await api.post(`/admin/notes/${targetType}/${targetId}`, { content });
    return unwrap(res);
  },

  updateInternalNote: async (noteId: string, content: string) => {
    const res = await api.patch(`/admin/notes/${noteId}`, { content });
    return unwrap(res);
  },

  deleteInternalNote: async (noteId: string) => {
    const res = await api.delete(`/admin/notes/${noteId}`);
    return unwrap(res);
  },

  // ── Premium / Billing Admin ─────────────────────────────────────────

  getPremiumStats: async () => {
    const res = await api.get('/admin/premium/subscriptions/stats');
    return unwrap(res);
  },

  getPremiumSubscriptions: async (params?: {
    page?: number; limit?: number; status?: string;
    search?: string; sortBy?: string; sortOrder?: string;
  }) => {
    const res = await api.get('/admin/premium/subscriptions', { params });
    return unwrap(res);
  },

  getPremiumSubscriptionDetail: async (id: string) => {
    const res = await api.get(`/admin/premium/subscriptions/${id}`);
    return unwrap(res);
  },

  cancelPremiumSubscription: async (id: string, reason?: string) => {
    const res = await api.patch(`/admin/premium/subscriptions/${id}/cancel`, { reason });
    return unwrap(res);
  },

  refundPayment: async (invoiceId: string, reason?: string) => {
    const res = await api.post('/admin/premium/refund', { invoiceId, reason });
    return unwrap(res);
  },

  flagFraud: async (subscriptionId: string, reason?: string) => {
    const res = await api.post('/admin/premium/flag-fraud', { subscriptionId, reason });
    return unwrap(res);
  },

  getAdminPayments: async (params?: {
    page?: number; limit?: number; status?: string;
    subscriptionId?: string; userId?: string;
  }) => {
    const res = await api.get('/admin/premium/payments', { params });
    return unwrap(res);
  },

  // ── Feature Flags / Bakım Modu ──────────────────────────────────────

  getFeatureFlags: async (params?: { category?: string; search?: string }) => {
    const res = await api.get('/admin/features', { params });
    return unwrap(res);
  },

  createFeatureFlag: async (data: {
    key: string; name: string; description?: string;
    category?: string; isEnabled?: boolean;
  }) => {
    const res = await api.post('/admin/features', data);
    return unwrap(res);
  },

  toggleFeatureFlag: async (key: string, isEnabled: boolean) => {
    const res = await api.patch(`/admin/features/${key}/toggle`, { isEnabled });
    return unwrap(res);
  },

  updateFeatureFlag: async (key: string, data: { name?: string; description?: string; category?: string }) => {
    const res = await api.patch(`/admin/features/${key}`, data);
    return unwrap(res);
  },

  deleteFeatureFlag: async (key: string) => {
    const res = await api.delete(`/admin/features/${key}`);
    return unwrap(res);
  },

  getMaintenanceMode: async () => {
    const res = await api.get('/admin/features/maintenance');
    return unwrap(res);
  },

  setMaintenanceMode: async (enabled: boolean, message?: string) => {
    const res = await api.patch('/admin/features/maintenance/toggle', { enabled, message });
    return unwrap(res);
  },
};
