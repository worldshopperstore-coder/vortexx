'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import { cn, formatTimestamp, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { api } from '@/services/api';
import { useUIStore } from '@/stores/ui.store';

interface DMRoom {
  id: string;
  isGroup: boolean;
  name: string | null;
  iconUrl: string | null;
  updatedAt: string;
  lastMessage: { content: string; authorUsername: string } | null;
  participants: Array<{
    userId: string;
    user: { id: string; username: string; displayName: string; avatarKey: string | null; status: 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE' };
  }>;
}

export function DMList() {
  const router = useRouter();
  const params = useParams<{ channelId?: string }>();
  const openProfileModal = useUIStore((s) => s.openProfileModal);

  const { data: rooms = [] } = useQuery<DMRoom[]>({
    queryKey: ['dm-rooms'],
    queryFn: async () => {
      const { data } = await api.get('/dm');
      return data.data as DMRoom[];
    },
  });

  const closeRoom = async (e: React.MouseEvent, roomId: string) => {
    e.stopPropagation();
    await api.delete(`/dm/${roomId}`);
    router.push('/channels/me');
  };

  return (
    <div className="flex h-full w-60 flex-col bg-surface-800">
      {/* Header */}
      <div className="flex h-12 items-center border-b border-surface-700 px-4">
        <input
          placeholder="Find a conversation"
          className="vortex-input w-full py-1 text-sm"
        />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin py-2 px-2">
        {/* Friends quick link */}
        <button
          onClick={() => router.push('/channels/me')}
          className={cn(
            'sidebar-item w-full flex items-center gap-3 rounded px-2 py-2 text-left',
            !params.channelId && 'bg-surface-600 text-white',
          )}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-600">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
          </div>
          <span className="font-medium">Friends</span>
        </button>

        {/* DM section header */}
        <div className="mt-4 flex items-center justify-between px-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Direct Messages
          </span>
          <Tooltip content="New DM" side="top">
            <button className="text-zinc-400 hover:text-white transition-colors">
              <Plus size={14} />
            </button>
          </Tooltip>
        </div>

        {/* DM Rooms */}
        {rooms.map((room) => {
          const isActive = params.channelId === room.id;
          const otherParticipant = room.isGroup ? null : room.participants[0]?.user;
          const displayName = room.isGroup
            ? room.name ?? 'Group DM'
            : otherParticipant?.displayName ?? otherParticipant?.username ?? 'Unknown';
          const avatar = room.isGroup ? room.iconUrl : buildStorageUrl(otherParticipant?.avatarKey ?? null);
          const status = room.isGroup ? undefined : otherParticipant?.status;

          return (
            <button
              key={room.id}
              onClick={() => router.push(`/channels/me/${room.id}`)}
              className={cn(
                'sidebar-item group w-full flex items-center gap-2 rounded px-2 py-1.5 text-left relative',
                isActive && 'bg-surface-600 text-white',
              )}
            >
              <Avatar
                src={avatar}
                username={displayName}
                size={32}
                status={status}
                showStatus={!room.isGroup}
                onClick={
                  !room.isGroup && otherParticipant
                    ? () => openProfileModal(otherParticipant.id)
                    : undefined
                }
              />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-white">{displayName}</span>
                {room.lastMessage && (
                  <span className="truncate text-[11px] text-zinc-500">
                    {room.lastMessage.content}
                  </span>
                )}
              </div>
              <button
                onClick={(e) => closeRoom(e, room.id)}
                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-white"
                aria-label="Close DM"
              >
                <X size={12} />
              </button>
            </button>
          );
        })}
      </div>
    </div>
  );
}
