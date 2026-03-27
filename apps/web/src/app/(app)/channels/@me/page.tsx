'use client';

import { DMList } from '@/components/layout/DMList';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { useUIStore } from '@/stores/ui.store';

export default function DMHomePage() {
  const { mobileChannelListOpen, setMobileChannelList } = useUIStore();

  return (
    <>
      {/* Desktop: always visible DM list */}
      <div className="hidden md:flex">
        <DMList />
      </div>

      {/* Mobile: DM list drawer */}
      <MobileDrawer open={mobileChannelListOpen} onClose={() => setMobileChannelList(false)} side="left" width="w-60">
        <DMList />
      </MobileDrawer>

      <div className="flex-1 flex flex-col overflow-hidden">
        <MobileHeader title="Doğrudan Mesajlar" showChannelList />
        <div className="flex-1 flex items-center justify-center bg-surface-700">
          <div className="text-center px-4">
            <div className="text-6xl mb-4">💬</div>
            <h2 className="text-xl font-bold text-surface-50 mb-2">Doğrudan Mesajlar</h2>
            <p className="text-surface-200 text-sm max-w-xs">
              Bir arkadaşını seç veya yeni bir sohbet başlat.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
