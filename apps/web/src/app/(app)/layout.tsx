'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { ServerSidebar } from '@/components/layout/ServerSidebar';
import { socketService } from '@/services/socket.service';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { SettingsDrawer } from '@/features/settings/SettingsDrawer';
import { UserProfileModal } from '@/features/profile/UserProfileModal';
import { ServerSettingsModal } from '@/features/servers/settings/ServerSettingsModal';
import { CosmeticShopModal } from '@/features/shop/CosmeticShopModal';
import { CreateServerModal } from '@/features/servers/CreateServerModal';
import { CreateChannelModal } from '@/features/servers/CreateChannelModal';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 2, refetchOnWindowFocus: false },
  },
});

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, hydrate } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      socketService.connect();
      return () => {
        socketService.disconnect();
      };
    }
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-surface-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center animate-pulse">
            <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none">
              <path d="M24 14c-1.657 3.314-2.5 6.5-2.5 10s.843 6.686 2.5 10M14 20c3.314 1.657 6.5 2.5 10 2.5s6.686-.843 10-2.5M14 28c3.314-1.657 6.5-2.5 10-2.5s6.686.843 10 2.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-surface-200 text-sm">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex h-screen overflow-hidden">
        {/* Server sidebar (72px) */}
        <ServerSidebar />
        {/* Rest of the app */}
        <div className="flex-1 flex overflow-hidden">
          {children}
        </div>
      </div>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
      <SettingsDrawer />
      <UserProfileModal />
      <ServerSettingsModal />
      <CosmeticShopModal />
      <CreateServerModal />
      <CreateChannelModal />
    </QueryClientProvider>
  );
}
