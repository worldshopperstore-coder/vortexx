'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { IGameActivity, GameActivityType } from '@vortex/types';

const activityLabels: Record<GameActivityType, string> = {
  PLAYING: 'Oynuyor',
  STREAMING: 'Yayında',
  LISTENING: 'Dinliyor',
  WATCHING: 'İzliyor',
  COMPETING: 'Yarışıyor',
  CUSTOM: '',
};

const activityColors: Record<GameActivityType, string> = {
  PLAYING: 'text-green-400',
  STREAMING: 'text-purple-400',
  LISTENING: 'text-brand-400',
  WATCHING: 'text-blue-400',
  COMPETING: 'text-orange-400',
  CUSTOM: 'text-zinc-400',
};

function formatElapsed(startedAt: string): string {
  const diff = Date.now() - new Date(startedAt).getTime();
  const mins = Math.floor(diff / 60_000);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) return `${hrs}s ${mins % 60}dk`;
  return `${mins}dk`;
}

interface GameActivityCardProps {
  activity: IGameActivity;
  compact?: boolean;
  className?: string;
}

export function GameActivityCard({ activity, compact = false, className }: GameActivityCardProps) {
  const [elapsed, setElapsed] = useState(() => formatElapsed(activity.startedAt));

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(formatElapsed(activity.startedAt));
    }, 60_000);
    return () => clearInterval(interval);
  }, [activity.startedAt]);

  const label = activityLabels[activity.type];
  const color = activityColors[activity.type];

  if (compact) {
    return (
      <div className={cn('flex items-center gap-1.5 text-xs truncate', className)}>
        <span className={cn('font-medium', color)}>{label}</span>
        <span className="text-zinc-300 truncate">{activity.name}</span>
      </div>
    );
  }

  return (
    <div className={cn('flex items-start gap-3 rounded-lg bg-surface-700/50 p-3', className)}>
      {/* Game image */}
      {activity.largeImageUrl ? (
        <div className="relative flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden">
          <Image
            src={activity.largeImageUrl}
            alt={activity.name}
            fill
            className="object-cover"
          />
          {activity.smallImageUrl && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full overflow-hidden border-2 border-surface-700">
              <Image src={activity.smallImageUrl} alt="" fill className="object-cover" />
            </div>
          )}
        </div>
      ) : (
        <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-surface-600 flex items-center justify-center">
          <span className="text-2xl font-bold text-zinc-500">
            {activity.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      {/* Info */}
      <div className="flex flex-col min-w-0 flex-1">
        <span className={cn('text-xs font-semibold uppercase tracking-wide', color)}>
          {label}
        </span>
        <span className="text-sm font-semibold text-white truncate">{activity.name}</span>
        {activity.details && (
          <span className="text-xs text-zinc-400 truncate">{activity.details}</span>
        )}
        {activity.state && (
          <span className="text-xs text-zinc-500 truncate">{activity.state}</span>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] text-zinc-500">{elapsed} dir oynuyor</span>
          {activity.partySize != null && activity.partyMax != null && (
            <span className="text-[10px] text-zinc-400">
              Parti ({activity.partySize}/{activity.partyMax})
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
