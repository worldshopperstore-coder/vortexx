'use client';

import { DMList } from '@/components/layout/DMList';

export default function DMHomePage() {
  return (
    <>
      <DMList />
      <div className="flex-1 flex items-center justify-center bg-surface-700">
        <div className="text-center">
          <div className="text-6xl mb-4">💬</div>
          <h2 className="text-xl font-bold text-surface-50 mb-2">Doğrudan Mesajlar</h2>
          <p className="text-surface-200 text-sm max-w-xs">
            Bir arkadaşını seç veya yeni bir sohbet başlat.
          </p>
        </div>
      </div>
    </>
  );
}
