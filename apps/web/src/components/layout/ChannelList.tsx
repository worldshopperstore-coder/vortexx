'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ChevronDown, Plus, Hash, Lock, Settings, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/Tooltip';
import { api } from '@/services/api';
import { useUIStore } from '@/stores/ui.store';
import { VoiceRoomCard } from '@/features/voice/VoiceRoomCard';
import { ServerVerificationBadge } from '@/components/ui/ServerVerificationBadge';
import { VoiceStatusBar } from '@/features/voice/VoiceStatusBar';
import type { VoiceRoomTheme, IVoiceParticipant } from '@vortex/types';

interface Channel {
  id: string;
  name: string;
  type: 'TEXT' | 'VOICE' | 'ANNOUNCEMENT';
  isPrivate: boolean;
  categoryId: string | null;
  topic?: string;
  userLimit?: number;
  voiceTheme?: VoiceRoomTheme;
  voiceParticipants?: IVoiceParticipant[];
}

interface Category {
  id: string;
  name: string;
  position: number;
  channels: Channel[];
}

interface ServerDetails {
  id: string;
  name: string;
  iconUrl: string | null;
  verificationStatus: string;
  categories: Category[];
  uncategorized: Channel[];
}

const channelIcon = (type: Channel['type'], locked: boolean) => {
  if (locked) return <Lock size={14} />;
  if (type === 'VOICE')
    return (
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
      </svg>
    );
  return <Hash size={14} />;
};

export function ChannelList() {
  const params = useParams<{ serverId: string; channelId?: string }>();
  const { serverId, channelId } = params;
  const router = useRouter();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const openEditServerModal = useUIStore((s) => s.openEditServerModal);
  const openCreateChannelModal = useUIStore((s) => s.openCreateChannelModal);
  const voiceChannelId = useUIStore((s) => s.voiceChannelId);
  const joinVoice = useUIStore((s) => s.joinVoice);

  const { data: server } = useQuery<ServerDetails>({
    queryKey: ['server', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}`);
      return data;
    },
    select: (raw: any): ServerDetails => {
      const channels: Channel[] = raw.channels ?? [];
      const cats: { id: string; name: string; position: number }[] = raw.categories ?? [];
      const uncategorized = channels.filter((c: Channel) => !c.categoryId);
      const categories: Category[] = cats.map((cat) => ({
        ...cat,
        channels: channels.filter((c: Channel) => c.categoryId === cat.id),
      }));
      return { id: raw.id, name: raw.name, iconUrl: raw.iconUrl ?? raw.iconKey, verificationStatus: raw.verificationStatus ?? 'NONE', categories, uncategorized };
    },
    enabled: !!serverId,
  });

  if (!server) {
    return (
      <div className="flex h-full w-60 flex-col bg-surface-800">
        <div className="h-12 border-b border-surface-700 animate-pulse" />
        <div className="flex-1 p-2 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-8 rounded bg-surface-700 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const renderChannel = (ch: Channel) => {
    const isActive = ch.id === channelId;

    // Voice channels → premium card
    if (ch.type === 'VOICE') {
      return (
        <VoiceRoomCard
          key={ch.id}
          channelName={ch.name}
          theme={ch.voiceTheme ?? ('DEFAULT' as VoiceRoomTheme)}
          participants={ch.voiceParticipants ?? []}
          userLimit={ch.userLimit}
          isActive={voiceChannelId === ch.id}
          onJoin={() => {
            joinVoice(ch.id);
            router.push(`/channels/${serverId}/${ch.id}`);
          }}
          className="mx-1 mb-1"
        />
      );
    }

    return (
      <button
        key={ch.id}
        onClick={() => router.push(`/channels/${serverId}/${ch.id}`)}
        className={cn('channel-btn w-full', isActive && 'active')}
      >
        <span className={cn('text-zinc-400', isActive && 'text-white')}>
          {channelIcon(ch.type, ch.isPrivate)}
        </span>
        <span className="flex-1 truncate text-left text-[15px]">{ch.name}</span>
      </button>
    );
  };

  return (
    <div className="flex h-full w-60 flex-col bg-surface-800">
      {/* Server header */}
      <div className="flex h-12 items-center justify-between border-b border-surface-700 px-4 hover:bg-surface-700 transition-colors">
        <span className="font-semibold text-white truncate cursor-default">{server.name}</span>
        <div className="flex items-center gap-2">
          <ServerVerificationBadge status={server.verificationStatus} size={14} />
          <Tooltip content="Oda Kur" side="bottom">
            <button
              onClick={() => openCreateChannelModal(serverId, null, 'VOICE')}
              className="inline-flex items-center gap-1 rounded-md border border-brand-500/40 bg-brand-500/15 px-2 py-1 text-xs font-semibold text-brand-300 hover:bg-brand-500/25 hover:text-brand-200 transition-colors"
            >
              <Volume2 size={12} />
              Oda Kur
            </button>
          </Tooltip>
          <Tooltip content="Sunucu Ayarları" side="bottom">
            <button
              onClick={() => openEditServerModal(serverId)}
              className="rounded p-1 text-zinc-400 hover:text-white transition-colors"
            >
              <Settings size={16} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto scrollbar-thin py-2 px-2 space-y-0.5">
        {/* Uncategorized channels */}
        {server.uncategorized?.map(renderChannel)}

        {/* Categories */}
        {server.categories?.map((cat) => (
          <div key={cat.id} className="mt-3">
            <button
              onClick={() => setCollapsed((c) => ({ ...c, [cat.id]: !c[cat.id] }))}
              className="flex w-full items-center gap-1 px-1 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <ChevronDown
                size={12}
                className={cn('transition-transform', collapsed[cat.id] && '-rotate-90')}
              />
              {cat.name}
              <span className="ml-auto">
                <Tooltip content="Kanal Oluştur" side="top">
                  <Plus
                    size={14}
                    className="opacity-70 hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCreateChannelModal(serverId, cat.id);
                    }}
                  />
                </Tooltip>
              </span>
            </button>
            {!collapsed[cat.id] && (
              <div className="mt-0.5 space-y-0.5">{cat.channels?.map(renderChannel)}</div>
            )}
          </div>
        ))}
      </div>

      {/* Voice status bar */}
      <VoiceStatusBar
        channelName={
          voiceChannelId
            ? [...(server.uncategorized ?? []), ...(server.categories ?? []).flatMap((c) => c.channels)]
                .find((ch) => ch.id === voiceChannelId)?.name
            : undefined
        }
      />
    </div>
  );
}
