'use client';

import { Zap, Users, Check } from 'lucide-react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { ServerVerificationBadge } from '@/components/ui/ServerVerificationBadge';
import type { DiscoverServerItem } from '@/services/server.service';

interface ServerCardProps {
  server: DiscoverServerItem;
  onJoin: (serverId: string) => void;
  onNavigate: (serverId: string) => void;
  joining?: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  GAMING: 'bg-purple-500/20 text-purple-300',
  MUSIC: 'bg-pink-500/20 text-pink-300',
  EDUCATION: 'bg-blue-500/20 text-blue-300',
  SCIENCE: 'bg-cyan-500/20 text-cyan-300',
  ENTERTAINMENT: 'bg-yellow-500/20 text-yellow-300',
  COMMUNITY: 'bg-green-500/20 text-green-300',
  OTHER: 'bg-zinc-500/20 text-zinc-300',
};

const CATEGORY_LABELS: Record<string, string> = {
  GAMING: 'Oyun',
  MUSIC: 'Müzik',
  EDUCATION: 'Eğitim',
  SCIENCE: 'Bilim',
  ENTERTAINMENT: 'Eğlence',
  COMMUNITY: 'Topluluk',
  OTHER: 'Diğer',
};

export function ServerCard({ server, onJoin, onNavigate, joining }: ServerCardProps) {
  const bannerUrl = buildStorageUrl(server.bannerKey ?? server.splashKey);
  const iconUrl = buildStorageUrl(server.iconKey);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-surface-800 border border-surface-700 hover:border-surface-500 transition-all duration-200 hover:shadow-lg hover:shadow-black/20">
      {/* Banner */}
      <div className="relative h-32 bg-gradient-to-br from-brand-600/40 to-purple-600/40 overflow-hidden">
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-800/80 to-transparent" />

        {/* Category badge */}
        {server.category && (
          <span className={cn(
            'absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-medium',
            CATEGORY_COLORS[server.category] ?? CATEGORY_COLORS.OTHER,
          )}>
            {CATEGORY_LABELS[server.category] ?? server.category}
          </span>
        )}
      </div>

      {/* Icon + Info */}
      <div className="relative px-4 pb-4">
        {/* Icon overlapping banner */}
        <div className="absolute -top-8 left-4">
          <div className="h-16 w-16 rounded-2xl bg-surface-700 border-4 border-surface-800 overflow-hidden flex items-center justify-center">
            {iconUrl ? (
              <img src={iconUrl} alt={server.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-xl font-bold text-zinc-300">
                {server.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
        </div>

        {/* Name + Verification */}
        <div className="mt-10 flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-white truncate">{server.name}</h3>
          <ServerVerificationBadge status={server.verificationStatus} size={14} />
        </div>

        {/* Description */}
        <p className="mt-1 text-xs text-zinc-400 line-clamp-2 min-h-[2rem]">
          {server.description || 'Açıklama yok'}
        </p>

        {/* Tags */}
        {server.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {server.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-surface-700 text-zinc-400">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="mt-3 flex items-center gap-3 text-xs text-zinc-400">
          <span className="flex items-center gap-1">
            <Users size={12} />
            {server.memberCount.toLocaleString()}
          </span>
          {server.boostLevel > 0 && (
            <span className="flex items-center gap-1 text-brand-400">
              <Zap size={12} />
              Seviye {server.boostLevel}
            </span>
          )}
        </div>

        {/* Join / Go button */}
        <div className="mt-3">
          {server.isMember ? (
            <button
              onClick={() => onNavigate(server.id)}
              className="w-full py-1.5 rounded-lg bg-surface-600 text-sm font-medium text-zinc-300 hover:bg-surface-500 transition-colors flex items-center justify-center gap-1.5"
            >
              <Check size={14} />
              Katıldın — Git
            </button>
          ) : (
            <button
              onClick={() => onJoin(server.id)}
              disabled={joining}
              className="w-full py-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white hover:bg-brand-600 transition-colors disabled:opacity-50"
            >
              {joining ? 'Katılınıyor...' : 'Katıl'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
