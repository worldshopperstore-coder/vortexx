'use client';

import { useState } from 'react';
import AdminServerList from '@/features/admin/AdminServerList';
import AdminServerDetail from '@/features/admin/AdminServerDetail';

export default function AdminServersPage() {
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);

  if (selectedServerId) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <AdminServerDetail serverId={selectedServerId} onBack={() => setSelectedServerId(null)} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <AdminServerList onSelectServer={setSelectedServerId} />
    </div>
  );
}
