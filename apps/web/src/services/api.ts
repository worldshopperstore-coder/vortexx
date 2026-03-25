import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';
import { supabase } from '@/lib/supabase';

const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/api/v1`;

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 15_000,
});

api.interceptors.request.use(async (config) => {
  // Prefer Supabase token, fallback to legacy token
  let token = useAuthStore.getState().accessToken;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      token = session.access_token;
    }
  } catch {
    // Supabase not configured — use legacy token
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

function processQueue(err: unknown, token: string | null = null) {
  pendingQueue.forEach((p) => (err ? p.reject(err) : p.resolve(token!)));
  pendingQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(normalizeError(error));
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers = { ...original.headers, Authorization: `Bearer ${token}` };
        return api(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      // Try Supabase refresh first
      const { data: { session } } = await supabase.auth.refreshSession();
      if (session?.access_token) {
        const accessToken = session.access_token;
        useAuthStore.getState().setToken(accessToken);
        processQueue(null, accessToken);
        original.headers = { ...original.headers, Authorization: `Bearer ${accessToken}` };
        return api(original);
      }

      // Fallback to legacy refresh
      const { data } = await axios.post<{ data: { accessToken: string } }>(
        `${BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true },
      );
      const { accessToken } = data.data;
      useAuthStore.getState().setToken(accessToken);
      processQueue(null, accessToken);
      original.headers = { ...original.headers, Authorization: `Bearer ${accessToken}` };
      return api(original);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      useAuthStore.getState().logout();
      return Promise.reject(normalizeError(refreshErr as AxiosError));
    } finally {
      isRefreshing = false;
    }
  },
);

function normalizeError(err: AxiosError): Error {
  const msg =
    (err.response?.data as { message?: string } | undefined)?.message ??
    err.message ??
    'An unexpected error occurred';
  const normalized = new Error(msg);
  (normalized as Error & { status?: number }).status = err.response?.status;
  return normalized;
}
