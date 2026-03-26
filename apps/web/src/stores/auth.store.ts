import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api as apiClient } from '@/services/api';
import { AuthUser } from '@/services/auth.service';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  setToken: (token: string) => void;
  hydrate: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: true,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ accessToken: token }),

      hydrate: async () => {
        set({ isLoading: true });
        try {
          const res = await apiClient.get('/users/@me');
          set({ user: res.data, isLoading: false });
        } catch {
          set({ user: null, isLoading: false });
        }
      },

      logout: async () => {
        try { await apiClient.post('/auth/logout'); } catch {}
        set({ user: null, accessToken: null });
        window.location.href = '/login';
      },
    }),
    {
      name: 'vortex-auth',
      partialize: (s) => ({ accessToken: s.accessToken }),
    },
  ),
);
