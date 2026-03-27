'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/stores/auth.store';
import { ServerSidebar } from '@/components/layout/ServerSidebar';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { socketService } from '@/services/socket.service';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useUIStore } from '@/stores/ui.store';

// Lazy-load heavy modals
const SettingsDrawer = dynamic(() => import('@/features/settings/SettingsDrawer').then((m) => ({ default: m.SettingsDrawer })), { ssr: false });
const UserProfileModal = dynamic(() => import('@/features/profile/UserProfileModal').then((m) => ({ default: m.UserProfileModal })), { ssr: false });
const ServerSettingsModal = dynamic(() => import('@/features/servers/settings/ServerSettingsModal').then((m) => ({ default: m.ServerSettingsModal })), { ssr: false });
const CosmeticShopModal = dynamic(() => import('@/features/shop/CosmeticShopModal').then((m) => ({ default: m.CosmeticShopModal })), { ssr: false });
const CreateServerModal = dynamic(() => import('@/features/servers/CreateServerModal').then((m) => ({ default: m.CreateServerModal })), { ssr: false });
const CreateChannelModal = dynamic(() => import('@/features/servers/CreateChannelModal').then((m) => ({ default: m.CreateChannelModal })), { ssr: false });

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
        {/* Server sidebar — hidden on mobile, visible on md+ */}
        <div className="hidden md:flex">
          <ServerSidebar />
        </div>

        {/* Mobile: server sidebar drawer */}
        <MobileServerDrawer />

        {/* Rest of the app */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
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

function MobileServerDrawer() {
  const { mobileSidebarOpen, setMobileSidebar } = useUIStore();

  return (
    <MobileDrawer open={mobileSidebarOpen} onClose={() => setMobileSidebar(false)} side="left" width="w-[72px]">
      <ServerSidebar />
    </MobileDrawer>
  );
}
