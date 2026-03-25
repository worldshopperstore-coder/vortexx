'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { GameActivityCard } from '@/features/activity/GameActivityCard';
import { PartyStatusBadge } from '@/features/activity/PartyStatusBadge';
import { PremiumName } from '@/features/premium/PremiumName';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { useActivityStore } from '@/stores/activity.store';

type Status = 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE';

interface ServerMember {
  userId: string;
  nickname: string | null;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarKey: string | null;
    status: Status;
    premiumTier: number;
  };
  roles: { id: string; name: string; color: string | null }[];
  isOwner: boolean;
}

interface MemberGroup {
  label: string;
  members: ServerMember[];
}

function groupMembers(members: ServerMember[]): MemberGroup[] {
  const online = members.filter((m) => m.user.status !== 'OFFLINE' && m.user.status !== 'INVISIBLE');
  const offline = members.filter((m) => m.user.status === 'OFFLINE' || m.user.status === 'INVISIBLE');

  const groups: MemberGroup[] = [];
  if (online.length) groups.push({ label: `Online — ${online.length}`, members: online });
  if (offline.length) groups.push({ label: `Offline — ${offline.length}`, members: offline });
  return groups;
}

export function MemberList() {
  const params = useParams<{ serverId: string }>();
  const { serverId } = params;
  const currentUser = useAuthStore((s) => s.user);

  const { data: members = [] } = useQuery<ServerMember[]>({
    queryKey: ['members', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/members`);
      return data.data as ServerMember[];
    },
    enabled: !!serverId,
    refetchInterval: 30_000,
  });

  const groups = groupMembers(members);
  const openProfileModal = useUIStore((s) => s.openProfileModal);
  const userActivities = useActivityStore((s) => s.userActivities);
  const userPartyStatuses = useActivityStore((s) => s.userPartyStatuses);

  return (
    <aside className="flex h-full w-60 flex-col bg-surface-800 border-l border-surface-700">
      <div className="h-12 border-b border-surface-700 flex items-center px-4">
        <span className="text-sm font-semibold text-zinc-400 uppercase tracking-wide">Members</span>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin py-2 px-2">
        {groups.map((group) => (
          <div key={group.label} className="mb-2">
            <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {group.label}
            </p>
            {group.members.map((m) => {
              const displayName = m.nickname ?? m.user.displayName ?? m.user.username;
              const isCurrentUser = m.userId === currentUser?.id;
              const highestColorRole = m.roles.find((r) => r.color);
              const activity = userActivities[m.userId];
              const partyStatus = userPartyStatuses[m.userId];
              return (
                <button
                  key={m.userId}
                  onClick={() => openProfileModal(m.userId)}
                  className={cn(
                    'sidebar-item w-full flex items-center gap-2 rounded px-2 py-1.5 text-left transition-colors',
                    isCurrentUser && 'ring-1 ring-brand-500/30',
                  )}
                >
                  <Avatar
                    src={buildStorageUrl(m.user.avatarKey)}
                    username={m.user.username}
                    size={32}
                    status={m.user.status}
                    showStatus
                  />
                  <div className="flex flex-col min-w-0">
                    <PremiumName
                      name={displayName}
                      premiumTier={
                        m.user.premiumTier >= 2 ? 'VORTEX_ULTRA'
                        : m.user.premiumTier >= 1 ? 'VORTEX_PLUS'
                        : 'NONE'
                      }
                      roleColor={highestColorRole?.color}
                      className="truncate text-sm text-white"
                    />
                    {activity && (
                      <GameActivityCard activity={activity} compact className="mt-0.5" />
                    )}
                    {partyStatus && partyStatus !== 'NONE' && (
                      <PartyStatusBadge status={partyStatus} animated={false} className="mt-0.5" />
                    )}
                    {m.isOwner && !activity && (
                      <Badge variant="owner" label="Owner" className="mt-0.5" />
                    )}
                    {m.user.premiumTier > 0 && !m.isOwner && !activity && (
                      <Badge variant="premium" label="Plus" className="mt-0.5" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
