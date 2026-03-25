'use client';

import { useState } from 'react';
import AdminUserList from '@/features/admin/AdminUserList';
import AdminUserDetail from '@/features/admin/AdminUserDetail';

export default function AdminUsersPage() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  if (selectedUserId) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <AdminUserDetail userId={selectedUserId} onBack={() => setSelectedUserId(null)} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <AdminUserList onSelectUser={setSelectedUserId} />
    </div>
  );
}
