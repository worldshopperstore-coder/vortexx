import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api as apiClient } from '@/services/api';
import { supabase } from '@/lib/supabase';
import { AuthUser } from '@/services/auth.service';

const DEMO_USER: AuthUser = {
  id: 'demo-user-1',
  email: 'demo@vortex.app',
  username: 'DemoUser',
  displayName: 'Demo Kullanıcı',
  tag: '0001',
  avatarKey: null,
  bannerKey: null,
  premiumTier: 'NONE',
  isVerified: true,
  status: 'ONLINE',
  statusMessage: '🚀 Demo modunda',
};

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isDemoMode: boolean;
  setUser: (user: AuthUser | null) => void;
  setToken: (token: string) => void;
  hydrate: () => Promise<void>;
  demoLogin: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: true,
      isDemoMode: false,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ accessToken: token }),

      demoLogin: () => set({ user: DEMO_USER, accessToken: 'demo-token', isLoading: false, isDemoMode: true }),

      hydrate: async () => {
        if (get().isDemoMode) {
          set({ isLoading: false });
          return;
        }
        set({ isLoading: true });

        // Try Supabase session first
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            set({ accessToken: session.access_token });
          }
        } catch {
          // Supabase not configured yet — fallback to legacy
        }

        try {
          const res = await apiClient.get('/users/@me');
          set({ user: res.data.data, isLoading: false });
        } catch {
          set({ user: null, isLoading: false });
        }
      },

      logout: async () => {
        if (get().isDemoMode) {
          set({ user: null, accessToken: null, isDemoMode: false });
          window.location.href = '/login';
          return;
        }
        try { await supabase.auth.signOut(); } catch {}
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
