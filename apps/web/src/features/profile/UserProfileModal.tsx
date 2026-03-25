'use client';

import { useQuery } from '@tanstack/react-query';
import { X, MessageSquare, UserPlus, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { useActivityStore } from '@/stores/activity.store';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { GameActivityCard } from '@/features/activity/GameActivityCard';
import { PartyStatusBadge } from '@/features/activity/PartyStatusBadge';
import { PremiumName } from '@/features/premium/PremiumName';
import { BadgeRow } from '@/features/premium/PremiumBadge';
import { AvatarFrame, resolveFrame } from '@/features/premium/AvatarFrame';
import { useCosmeticEffects } from '@/hooks/useCosmeticEffects';
import { buildStorageUrl } from '@/lib/utils';
import { api } from '@/services/api';

interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  tag: string;
  avatarKey: string | null;
  bannerKey: string | null;
  accentColor: number | null;
  status: string;
  statusMessage: string | null;
  premiumTier: string;
  createdAt: string;
  bio?: string | null;
  badges?: string[];
}

const STATUS_LABEL: Record<string, string> = {
  ONLINE: 'Çevrimiçi',
  IDLE: 'Boşta',
  DND: 'Rahatsız Etme',
  INVISIBLE: 'Görünmez',
  OFFLINE: 'Çevrimdışı',
};

export function UserProfileModal() {
  const profileUserId = useUIStore((s) => s.profileModal);
  const closeModals = useUIStore((s) => s.closeModals);
  const currentUser = useAuthStore((s) => s.user);
  const cosmetics = useCosmeticEffects();

  const { data: user } = useQuery<PublicUser>({
    queryKey: ['user-profile', profileUserId],
    queryFn: async () => {
      const { data } = await api.get<{ data: PublicUser }>(`/users/${profileUserId}`);
      return data.data;
    },
    enabled: !!profileUserId,
  });

  if (!profileUserId) return null;

  const activity = useActivityStore((s) => profileUserId ? s.userActivities[profileUserId] : null);
  const partyStatus = useActivityStore((s) => profileUserId ? s.userPartyStatuses[profileUserId] : undefined);
  const isSelf = currentUser?.id === profileUserId;
  const isPremiumUser = user?.premiumTier === 'VORTEX_PLUS' || user?.premiumTier === 'VORTEX_ULTRA';
  const joinDate = user
    ? new Date(user.createdAt).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  const accentHsl = user?.accentColor
    ? `hsl(${user.accentColor}, 60%, 45%)`
    : 'hsl(250, 60%, 45%)';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeModals}
      />

      {/* Modal */}
      <div className={cn(
        'relative z-10 w-80 overflow-hidden rounded-2xl shadow-2xl',
        isPremiumUser ? 'bg-surface-800/90 backdrop-blur-premium border border-white/5' : 'bg-surface-800',
        isPremiumUser && 'shadow-depth-lg',
      )}>
        {/* Close */}
        <button
          onClick={closeModals}
          className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-zinc-400 hover:bg-surface-700 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {/* Banner */}
        <div
          className={cn('h-24 w-full relative', isPremiumUser && 'h-28')}
          style={
            buildStorageUrl(user?.bannerKey ?? null)
              ? {
                  backgroundImage: `url(${buildStorageUrl(user?.bannerKey ?? null)})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : { background: accentHsl }
          }
        >
          {/* Premium shimmer overlay */}
          {isPremiumUser && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
          )}
        </div>

        {/* Avatar */}
        <div className="-mt-9 px-4">
          {user ? (
            <AvatarFrame frame={cosmetics.avatarFrame ?? resolveFrame(user.premiumTier)} size={72}>
              <Avatar
                src={buildStorageUrl(user.avatarKey)}
                username={user.username}
                size={72}
                status={user.status as 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE'}
                showStatus
                className="ring-4 ring-surface-800"
              />
            </AvatarFrame>
          ) : (
            <div className="h-[72px] w-[72px] rounded-full bg-surface-700 animate-pulse ring-4 ring-surface-800" />
          )}
        </div>

        <div className="p-4 pt-2">
          {user ? (
            <>
              {/* Name */}
              <div className="mb-1 flex items-center gap-2 flex-wrap">
                <PremiumName
                  name={user.displayName ?? user.username}
                  premiumTier={user.premiumTier}
                  effect={cosmetics.nameEffect}
                  tag={user.tag}
                  className="text-lg text-white"
                />
              </div>

              {/* Badges */}
              <BadgeRow
                premiumTier={user.premiumTier}
                badges={user.badges ?? []}
                size="sm"
                className="mt-1"
              />

              <p className="mt-1 text-xs text-zinc-500">
                {STATUS_LABEL[user.status] ?? 'Çevrimiçi'}
                {user.statusMessage && ` — ${user.statusMessage}`}
              </p>

              {/* Game Activity */}
              {activity && (
                <>
                  <div className="my-3 h-px bg-surface-600" />
                  <GameActivityCard activity={activity} />
                </>
              )}

              {/* Party Status */}
              {partyStatus && partyStatus !== 'NONE' && (
                <div className="mt-2">
                  <PartyStatusBadge status={partyStatus} />
                </div>
              )}

              {user.bio && (
                <>
                  <div className="my-3 h-px bg-surface-600" />
                  <p className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {user.bio}
                  </p>
                </>
              )}

              <div className="my-3 h-px bg-surface-600" />
              <p className="mb-3 text-xs text-zinc-500">
                <span className="font-semibold text-zinc-400">Katılma Tarihi</span> {joinDate}
              </p>

              {/* Actions */}
              {!isSelf && (
                <div className="flex gap-2">
                  <button className="btn btn-primary flex-1 flex items-center justify-center gap-1.5 text-sm">
                    <UserPlus size={14} />
                    Arkadaş Ekle
                  </button>
                  <button className="btn flex-1 flex items-center justify-center gap-1.5 text-sm">
                    <MessageSquare size={14} />
                    Mesaj
                  </button>
                  <button
                    className="btn px-2.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/15"
                    title="Şikayet Et"
                  >
                    <ShieldAlert size={16} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2 animate-pulse mt-2">
              <div className="h-5 w-32 rounded bg-surface-700" />
              <div className="h-4 w-24 rounded bg-surface-700" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
