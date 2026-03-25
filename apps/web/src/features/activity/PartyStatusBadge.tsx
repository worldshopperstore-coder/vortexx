'use client';

import { cn } from '@/lib/utils';
import type { PartyStatus } from '@vortex/types';

const partyConfig: Record<PartyStatus, { label: string; color: string; glow: string } | null> = {
  NONE: null,
  LOOKING_FOR_DUO: {
    label: 'Duo Arıyor',
    color: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    glow: 'shadow-[0_0_8px_rgba(59,130,246,0.3)]',
  },
  LOOKING_FOR_PARTY: {
    label: 'Parti Arıyor',
    color: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
    glow: 'shadow-[0_0_8px_rgba(168,85,247,0.3)]',
  },
  IN_PARTY: {
    label: 'Partide',
    color: 'bg-green-500/20 text-green-400 border-green-500/40',
    glow: 'shadow-[0_0_8px_rgba(34,197,94,0.3)]',
  },
  IN_MATCH: {
    label: 'Maçta',
    color: 'bg-red-500/20 text-red-400 border-red-500/40',
    glow: 'shadow-[0_0_8px_rgba(239,68,68,0.3)]',
  },
  OPEN_TO_PLAY: {
    label: 'Oynamaya Açık',
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    glow: 'shadow-[0_0_8px_rgba(52,211,153,0.3)]',
  },
};

interface PartyStatusBadgeProps {
  status: PartyStatus;
  animated?: boolean;
  className?: string;
}

export function PartyStatusBadge({ status, animated = true, className }: PartyStatusBadgeProps) {
  const config = partyConfig[status];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        config.color,
        animated && config.glow,
        animated && 'animate-glow-pulse',
        className,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          status === 'LOOKING_FOR_DUO' && 'bg-blue-400',
          status === 'LOOKING_FOR_PARTY' && 'bg-purple-400',
          status === 'IN_PARTY' && 'bg-green-400',
          status === 'IN_MATCH' && 'bg-red-400',
          status === 'OPEN_TO_PLAY' && 'bg-emerald-400',
          animated && 'animate-pulse',
        )}
      />
      {config.label}
    </span>
  );
}
