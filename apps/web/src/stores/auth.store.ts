import { create } from 'zustand';
import { api } from '@/services/api';
import { AuthUser } from '@/services/auth.service';

const STORAGE_KEY = 'vortex-token';

function saveToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(STORAGE_KEY, token);
  else localStorage.removeItem(STORAGE_KEY);
}

function loadToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY);
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  setToken: (token: string) => void;
  hydrate: () => Promise<void>;
  logout: () => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isLoading: true,

  setUser: (user) => set({ user }),

  setToken: (token) => {
    saveToken(token);
    set({ accessToken: token });
  },

  hydrate: async () => {
    // If user already set (login just happened), done
    if (get().user) { set({ isLoading: false }); return; }

    const token = loadToken();
    if (!token) { set({ isLoading: false }); return; }

    set({ accessToken: token });

    try {
      const { data } = await api.get('/users/@me');
      set({ user: data, isLoading: false });
    } catch {
      saveToken(null);
      set({ user: null, accessToken: null, isLoading: false });
    }
  },

  logout: () => {
    const t = get().accessToken;
    if (t) api.post('/auth/logout').catch(() => {});
    saveToken(null);
    set({ user: null, accessToken: null });
    if (typeof window !== 'undefined') window.location.href = '/login';
  },

  clear: () => {
    saveToken(null);
    set({ user: null, accessToken: null });
  },
}));
