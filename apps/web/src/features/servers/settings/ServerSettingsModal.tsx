'use client';

import { useState } from 'react';
import { X, Settings, Users, Shield, Ban, Link, Hash, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { OverviewTab } from './OverviewTab';
import { MembersTab } from './MembersTab';
import { RolesTab } from './RolesTab';
import { BansTab } from './BansTab';
import { InviteTab } from './InviteTab';
import { ChannelsTab } from './ChannelsTab';
import { ServerBoostTab } from './ServerBoostTab';

type Tab = 'overview' | 'channels' | 'members' | 'roles' | 'bans' | 'invites' | 'boosts';

interface ServerDetails {
  id: string;
  name: string;
  boostCount?: number;
  boostLevel?: number;
  channels?: { id: string; name: string; type: string; topic: string | null; isNsfw: boolean; slowMode: number; position: number; categoryId: string | null; category: { id: string; name: string } | null }[];
  categories?: { id: string; name: string; position: number }[];
}

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Genel Bakış', icon: <Settings size={16} /> },
  { id: 'channels', label: 'Kanallar', icon: <Hash size={16} /> },
  { id: 'members', label: 'Üyeler', icon: <Users size={16} /> },
  { id: 'roles', label: 'Roller', icon: <Shield size={16} /> },
  { id: 'bans', label: 'Yasaklar', icon: <Ban size={16} /> },
  { id: 'invites', label: 'Davetler', icon: <Link size={16} /> },
  { id: 'boosts', label: 'Boost', icon: <Zap size={16} /> },
];

export function ServerSettingsModal() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const editServerModal = useUIStore((s) => s.editServerModal);
  const closeModals = useUIStore((s) => s.closeModals);

  const { data: server } = useQuery<ServerDetails>({
    queryKey: ['server', editServerModal],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${editServerModal}`);
      return data as ServerDetails;
    },
    enabled: !!editServerModal,
  });

  if (!editServerModal) return null;

  const serverId = editServerModal;

  // Find any text channel for invite creation — channels is a flat array from API
  const allChannels = server?.channels ?? [];
  const firstTextChannel = allChannels.find((ch) => ch?.type === 'TEXT') ?? allChannels[0];

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab serverId={serverId} />;
      case 'channels': return <ChannelsTab serverId={serverId} channels={(server?.channels ?? []) as any} categories={(server?.categories ?? []) as any} />;
      case 'members': return <MembersTab serverId={serverId} />;
      case 'roles': return <RolesTab serverId={serverId} />;
      case 'bans': return <BansTab serverId={serverId} />;
      case 'invites':
        return firstTextChannel
          ? <InviteTab serverId={serverId} activeChannelId={firstTextChannel.id} />
          : <p className="text-zinc-400">Bu sunucuda metin kanalı yok.</p>;
      case 'boosts':
        return <ServerBoostTab serverId={serverId} boostCount={server?.boostCount ?? 0} boostLevel={server?.boostLevel ?? 0} />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 animate-in fade-in duration-150">
      <div
        className="absolute inset-0"
        onClick={closeModals}
      />
      <div className="relative z-10 flex h-[640px] w-[860px] max-w-[95vw] overflow-hidden rounded-2xl bg-surface-900 shadow-2xl">
        {/* Sidebar */}
        <aside className="flex w-[220px] shrink-0 flex-col border-r border-surface-700 bg-surface-800 p-4">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-400 truncate">
            {server?.name ?? 'Sunucu Ayarları'}
          </h2>
          <nav className="flex flex-col gap-0.5">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  activeTab === tab.id
                    ? 'bg-surface-700 text-white'
                    : 'text-zinc-400 hover:bg-surface-700/60 hover:text-zinc-200',
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="flex flex-1 flex-col overflow-y-auto p-8">
          {renderTab()}
        </main>

        {/* Close button */}
        <button
          onClick={closeModals}
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-surface-700 hover:text-white transition-colors"
          aria-label="Kapat"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
