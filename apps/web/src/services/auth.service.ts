import { api } from './api';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  tag: string;
  avatarKey: string | null;
  bannerKey: string | null;
  premiumTier: string;
  isVerified: boolean;
  status: string;
  statusMessage: string | null;
  accentColor?: number | null;
  createdAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  totpCode?: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  password: string;
  displayName?: string;
}

export const authService = {
  async login(payload: LoginPayload) {
    const { data } = await api.post<{ data: { accessToken: string; user: AuthUser; requiresTwoFactor?: boolean } }>(
      '/auth/login',
      payload,
    );
    return data.data;
  },

  async register(payload: RegisterPayload) {
    const { data } = await api.post<{ data: { accessToken: string; user: AuthUser } }>(
      '/auth/register',
      payload,
    );
    return data.data;
  },

  async logout() {
    await api.post('/auth/logout');
  },

  async logoutAll() {
    await api.post('/auth/logout-all');
  },

  async refresh() {
    const { data } = await api.post<{ data: { accessToken: string } }>('/auth/refresh');
    return data.data;
  },

  async verifyEmail(token: string) {
    await api.post('/auth/verify-email', { token });
  },

  async forgotPassword(email: string) {
    await api.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, password: string) {
    await api.post('/auth/reset-password', { token, password });
  },

  async setup2FA() {
    const { data } = await api.post<{ data: { secret: string; qrDataUrl: string } }>(
      '/auth/2fa/setup',
    );
    return data.data;
  },

  async confirm2FA(code: string) {
    const { data } = await api.post<{ data: { backupCodes: string[] } }>('/auth/2fa/confirm', {
      code,
    });
    return data.data;
  },

  async disable2FA(code: string) {
    await api.post('/auth/2fa/disable', { code });
  },

  async getSessions() {
    const { data } = await api.get<{ data: unknown[] }>('/auth/sessions');
    return data.data;
  },

  async revokeSession(sessionId: string) {
    await api.delete(`/auth/sessions/${sessionId}`);
  },

  async supabaseSync(accessToken: string) {
    const { data } = await api.post<{ data: { user: AuthUser } }>(
      '/auth/supabase/sync',
      {},
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    return data.data;
  },
};
