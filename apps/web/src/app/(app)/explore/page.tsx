'use client';

import { MobileHeader } from '@/components/layout/MobileHeader';
import DiscoverServers from '@/features/servers/DiscoverServers';

export default function ExplorePage() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <MobileHeader title="Keşfet" showChannelList={false} />
      <DiscoverServers />
    </div>
  );
}
