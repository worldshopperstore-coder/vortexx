'use client';

import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';
import type { VoiceRoomTheme, IVoiceParticipant } from '@vortex/types';

const themeStyles: Record<VoiceRoomTheme, { bg: string; border: string; glow: string; label: string; icon: string }> = {
  DEFAULT: {
    bg: 'bg-surface-700/60',
    border: 'border-surface-600',
    glow: '',
    label: '',
    icon: '🎤',
  },
  CHILL: {
    bg: 'bg-gradient-to-br from-blue-900/30 to-cyan-900/20',
    border: 'border-cyan-500/20',
    glow: 'shadow-[0_0_16px_rgba(34,211,238,0.08)]',
    label: 'Chill',
    icon: '☕',
  },
  DUO: {
    bg: 'bg-gradient-to-br from-pink-900/30 to-rose-900/20',
    border: 'border-pink-500/20',
    glow: 'shadow-[0_0_16px_rgba(236,72,153,0.08)]',
    label: 'Duo',
    icon: '👥',
  },
  RANKED: {
    bg: 'bg-gradient-to-br from-amber-900/30 to-orange-900/20',
    border: 'border-amber-500/20',
    glow: 'shadow-[0_0_16px_rgba(245,158,11,0.08)]',
    label: 'Ranked',
    icon: '⚔️',
  },
  PARTY: {
    bg: 'bg-gradient-to-br from-purple-900/30 to-violet-900/20',
    border: 'border-purple-500/20',
    glow: 'shadow-[0_0_16px_rgba(168,85,247,0.08)]',
    label: 'Party',
    icon: '🎉',
  },
  MUSIC: {
    bg: 'bg-gradient-to-br from-green-900/30 to-emerald-900/20',
    border: 'border-green-500/20',
    glow: 'shadow-[0_0_16px_rgba(34,197,94,0.08)]',
    label: 'Music',
    icon: '🎵',
  },
};

interface VoiceRoomCardProps {
  channelName: string;
  theme?: VoiceRoomTheme;
  participants: IVoiceParticipant[];
  userLimit?: number;
  isActive?: boolean;
  onJoin?: () => void;
  className?: string;
}

export function VoiceRoomCard({
  channelName,
  theme = 'DEFAULT' as VoiceRoomTheme,
  participants,
  userLimit,
  isActive,
  onJoin,
  className,
}: VoiceRoomCardProps) {
  const style = themeStyles[theme] ?? themeStyles.DEFAULT;
  const isFull = userLimit != null && userLimit > 0 && participants.length >= userLimit;

  return (
    <div
      className={cn(
        'rounded-xl border p-3 transition-all duration-200 cursor-pointer',
        'hover:brightness-110',
        style.bg,
        style.border,
        style.glow,
        isActive && 'ring-1 ring-brand-500/50',
        className,
      )}
      onClick={!isFull ? onJoin : undefined}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-600/50 text-sm">
          {style.icon}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-white truncate block">{channelName}</span>
          {style.label && (
            <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">
              {style.label}
            </span>
          )}
        </div>
        {userLimit != null && userLimit > 0 && (
          <span
            className={cn(
              'text-[11px] font-medium',
              isFull ? 'text-red-400' : 'text-zinc-500',
            )}
          >
            {participants.length}/{userLimit}
          </span>
        )}
      </div>

      {/* Participants */}
      {participants.length > 0 && (
        <div className="flex flex-col gap-1">
          {participants.map((p) => (
            <div key={p.userId} className="flex items-center gap-2 px-1 py-0.5 rounded">
              <div className="relative">
                <Avatar
                  src={buildStorageUrl(p.user.avatarUrl)}
                  username={p.user.username}
                  size={24}
                  status={p.user.status}
                  showStatus
                />
                {p.isSpeaking && (
                  <span className="absolute inset-0 rounded-full ring-2 ring-green-400 animate-pulse" />
                )}
              </div>
              <span
                className={cn(
                  'text-xs truncate',
                  p.isSpeaking ? 'text-green-400 font-medium' : 'text-zinc-400',
                  p.isMuted && 'text-zinc-600',
                )}
              >
                {p.user.displayName}
              </span>
              {p.isMuted && (
                <svg className="w-3 h-3 text-red-400 flex-shrink-0 ml-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="1" y1="1" x2="23" y2="23" />
                  <path d="M9 9v3a3 3 0 005.12 2.12M15 9.34V4a3 3 0 00-5.94-.6" />
                  <path d="M17 16.95A7 7 0 015 12v-2m14 0v2c0 .76-.12 1.49-.34 2.18" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
              )}
              {p.isDeafened && (
                <svg className="w-3 h-3 text-red-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 14h3a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-7a9 9 0 0118 0v7a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {participants.length === 0 && (
        <p className="text-[11px] text-zinc-600 px-1">Boş — katılmak için tıkla</p>
      )}
    </div>
  );
}
