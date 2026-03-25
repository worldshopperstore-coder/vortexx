'use client';

import { useState } from 'react';
import { Users, Clock, UserPlus, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FriendsList } from './FriendsList';
import { PendingRequests } from './PendingRequests';
import { AddFriend } from './AddFriend';
import { BlockedList } from './BlockedList';
import { useQuery } from '@tanstack/react-query';
import { friendService } from '@/services/friend.service';

type Tab = 'friends' | 'pending' | 'add' | 'blocked';

const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
  { id: 'friends', label: 'Arkadaşlar', icon: Users },
  { id: 'pending', label: 'Bekliyor', icon: Clock },
  { id: 'add', label: 'Arkadaş Ekle', icon: UserPlus },
  { id: 'blocked', label: 'Engellenenler', icon: Ban },
];

export function FriendsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('friends');

  const { data: pendingReqs = [] } = useQuery({
    queryKey: ['friend-requests-pending'],
    queryFn: () => friendService.getPendingRequests(),
  });

  return (
    <div className="flex flex-1 flex-col bg-surface-700 min-w-0">
      {/* Header */}
      <div className="flex h-12 items-center gap-1 border-b border-surface-600 px-4">
        <div className="mr-2 flex items-center gap-2 border-r border-surface-600 pr-2">
          <Users size={18} className="text-zinc-400" />
          <span className="text-sm font-semibold text-white">Arkadaşlar</span>
        </div>
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'relative rounded px-3 py-1 text-sm font-medium transition-colors',
              activeTab === id
                ? 'bg-surface-600 text-white'
                : 'text-zinc-400 hover:bg-surface-600 hover:text-zinc-200',
              id === 'add' && 'text-green-400 hover:text-green-300',
            )}
          >
            {label}
            {id === 'pending' && pendingReqs.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {pendingReqs.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'friends' && <FriendsList />}
        {activeTab === 'pending' && <PendingRequests />}
        {activeTab === 'add' && <AddFriend />}
        {activeTab === 'blocked' && <BlockedList />}
      </div>
    </div>
  );
}
