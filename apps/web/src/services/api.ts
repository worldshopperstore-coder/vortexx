import axios from 'axios';
import { useAuthStore } from '@/stores/auth.store';

export const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/api/v1`,
  timeout: 15_000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwrap backend { data: X } wrapper + handle 401
api.interceptors.response.use(
  (res) => {
    // Backend ResponseInterceptor wraps everything in { data: payload }
    const body = res.data;
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      const keys = Object.keys(body);
      if (keys.length === 1 && keys[0] === 'data') {
        res.data = body.data;
      }
    }
    return res;
  },
  (error) => {
    // On 401, clear auth and redirect to login (no refresh complexity)
    if (error.response?.status === 401) {
      const url = error.config?.url ?? '';
      // Don't redirect if it's the login/register call itself
      if (!url.includes('/auth/')) {
        useAuthStore.getState().clear();
        if (typeof window !== 'undefined') window.location.href = '/login';
      }
    }
    // Normalize error message
    const msg =
      error.response?.data?.message ??
      error.message ??
      'Bir hata oluştu';
    return Promise.reject(new Error(msg));
  },
);
