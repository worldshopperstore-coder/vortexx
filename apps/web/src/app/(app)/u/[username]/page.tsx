'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Globe, Users, MessageSquare, UserPlus, ShieldAlert, BadgeCheck, Link2, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { Avatar } from '@/components/ui/Avatar';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { XpProgressBar } from '@/components/ui/XpProgressBar';
import { PremiumName } from '@/features/premium/PremiumName';
import { BadgeRow } from '@/features/premium/PremiumBadge';
import { AvatarFrame, resolveFrame } from '@/features/premium/AvatarFrame';
import { ProfileShowcaseDisplay } from '@/features/premium/ProfileShowcaseDisplay';
import { api } from '@/services/api';
import type { FrameStyle } from '@/features/premium/AvatarFrame';
import type { NameEffect } from '@/features/premium/PremiumName';

interface PublicProfile {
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
  premiumSince: string | null;
  bio: string | null;
  badges: string;
  isVerified: boolean;
  lastSeen: string | null;
  mutualFriendsCount: number;
  level: number;
  totalXp: number;
  currentXp: number;
  entitlements: { cosmetic: { key: string; type: string; name: string; rarity: string; previewUrl: string | null } }[];
  profile: {
    pronouns: string | null;
    location: string | null;
    website: string | null;
    avatarFrame: string | null;
    nameEffect: string | null;
    tagEffect: string | null;
    profileTheme: string | null;
    animatedName: boolean;
    spotifyTrack: string | null;
    customActivity: string | null;
    showcaseBadges: string[];
    showcaseGames: string[];
    showcaseLinks: { platform: string; url: string }[];
    showcaseCosmetics: string[];
  } | null;
}

const STATUS_LABEL: Record<string, string> = {
  ONLINE: 'Çevrimiçi',
  IDLE: 'Boşta',
  DND: 'Rahatsız Etme',
  INVISIBLE: 'Görünmez',
  OFFLINE: 'Çevrimdışı',
};

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const [copied, setCopied] = useState(false);

  const { data: user, isLoading, error } = useQuery<PublicProfile>({
    queryKey: ['public-profile', params.username],
    queryFn: async () => {
      const { data } = await api.get(`/users/username/${params.username}`);
      return data;
    },
    enabled: !!params.username,
  });

  const copyProfileLink = () => {
    const url = `${window.location.origin}/u/${params.username}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-900">
        <div className="w-full max-w-2xl animate-pulse space-y-4 p-8">
          <div className="h-40 rounded-2xl bg-surface-700" />
          <div className="h-6 w-48 rounded bg-surface-700" />
          <div className="h-4 w-32 rounded bg-surface-700" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface-900 text-center">
        <h1 className="text-2xl font-bold text-white">Kullanıcı bulunamadı</h1>
        <p className="mt-2 text-zinc-400">Bu kullanıcı adına sahip bir kullanıcı yok veya hesap devre dışı.</p>
        <button onClick={() => router.back()} className="btn btn-primary mt-4">
          <ArrowLeft size={16} />
          Geri Dön
        </button>
      </div>
    );
  }

  const isSelf = currentUser?.id === user.id;
  const isPremium = user.premiumTier === 'VORTEX_PLUS' || user.premiumTier === 'VORTEX_ULTRA';
  const frame: FrameStyle = (user.profile?.avatarFrame as FrameStyle) ?? resolveFrame(user.premiumTier);
  const nameEffect: NameEffect | undefined = (user.profile?.nameEffect as NameEffect | undefined) ?? undefined;
  const badges: string[] = (() => {
    try { return JSON.parse(user.badges); } catch { return []; }
  })();

  const joinDate = new Date(user.createdAt).toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  const accentHsl = user.accentColor
    ? `hsl(${user.accentColor}, 60%, 45%)`
    : 'hsl(250, 60%, 45%)';

  return (
    <div className="min-h-screen bg-surface-900 py-8 px-4">
      <div className="mx-auto max-w-2xl">
        {/* Back + Share bar */}
        <div className="mb-4 flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft size={16} />
            Geri
          </button>
          <button
            onClick={copyProfileLink}
            className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
            {copied ? 'Kopyalandı!' : 'Profil Linki'}
          </button>
        </div>

        {/* Profile Card */}
        <div className={cn(
          'overflow-hidden rounded-2xl shadow-2xl',
          isPremium ? 'bg-surface-800/90 backdrop-blur-premium border border-white/5 shadow-depth-lg' : 'bg-surface-800',
        )}>
          {/* Banner */}
          <div
            className={cn('relative w-full', isPremium ? 'h-44' : 'h-36')}
            style={
              buildStorageUrl(user.bannerKey)
                ? {
                    backgroundImage: `url(${buildStorageUrl(user.bannerKey)})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : { background: `linear-gradient(135deg, ${accentHsl}, hsl(${((user.accentColor ?? 250) + 40) % 360}, 50%, 35%))` }
            }
          >
            {isPremium && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
            )}
          </div>

          {/* Avatar */}
          <div className="-mt-14 px-8">
            <AvatarFrame frame={frame} size={96}>
              <Avatar
                src={buildStorageUrl(user.avatarKey)}
                username={user.username}
                size={96}
                status={user.status as 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE'}
                showStatus
                className="ring-4 ring-surface-800"
              />
            </AvatarFrame>
          </div>

          <div className="p-8 pt-3">
            {/* Name & Tag */}
            <div className="flex items-center gap-2 flex-wrap">
              <PremiumName
                name={user.displayName ?? user.username}
                premiumTier={user.premiumTier}
                effect={nameEffect}
                tag={user.tag}
                className="text-2xl text-white"
              />
              {user.isVerified && (
                <BadgeCheck size={20} className="text-brand-400" />
              )}
              {user.level > 0 && <LevelBadge level={user.level} size="md" />}
            </div>

            {/* Badges */}
            <BadgeRow premiumTier={user.premiumTier} badges={badges} size="sm" className="mt-2" />

            {/* XP Progress */}
            {user.level > 0 && (
              <XpProgressBar
                level={user.level}
                currentXp={user.currentXp}
                nextLevelXp={Math.round(100 * Math.pow(user.level, 1.5))}
                className="mt-2"
              />
            )}

            {/* Status */}
            <p className="mt-2 text-sm text-zinc-500">
              {STATUS_LABEL[user.status] ?? 'Çevrimiçi'}
              {user.statusMessage && ` — ${user.statusMessage}`}
              {user.profile?.pronouns && (
                <span className="ml-2 text-zinc-600">• {user.profile.pronouns}</span>
              )}
            </p>

            {/* Profile info */}
            {(user.profile?.location || user.profile?.website || (!isSelf && user.mutualFriendsCount > 0)) && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-400">
                {user.profile?.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-zinc-500" />
                    {user.profile.location}
                  </span>
                )}
                {user.profile?.website && (
                  <a
                    href={user.profile.website.startsWith('http') ? user.profile.website : `https://${user.profile.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-brand-400 hover:underline"
                  >
                    <Globe size={14} />
                    {user.profile.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
                {!isSelf && user.mutualFriendsCount > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Users size={14} className="text-zinc-500" />
                    {user.mutualFriendsCount} ortak arkadaş
                  </span>
                )}
              </div>
            )}

            {/* Bio */}
            {user.bio && (
              <>
                <div className="my-4 h-px bg-surface-600" />
                <p className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">{user.bio}</p>
              </>
            )}

            {/* Showcase Links */}
            {user.profile?.showcaseLinks && user.profile.showcaseLinks.length > 0 && (
              <>
                <div className="my-4 h-px bg-surface-600" />
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Bağlantılar</p>
                <div className="flex flex-wrap gap-2">
                  {user.profile.showcaseLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-surface-700 px-3 py-1.5 text-sm text-zinc-300 hover:bg-surface-600 transition-colors"
                    >
                      <Link2 size={14} className="text-zinc-500" />
                      {link.platform}
                    </a>
                  ))}
                </div>
              </>
            )}

            {/* Showcase (badges, games, cosmetics) */}
            {user.profile && (user.profile.showcaseBadges.length > 0 || user.profile.showcaseGames.length > 0 || user.profile.showcaseCosmetics.length > 0) && (
              <>
                <div className="my-4 h-px bg-surface-600" />
                <ProfileShowcaseDisplay
                  showcase={{
                    badges: user.profile.showcaseBadges,
                    games: user.profile.showcaseGames,
                    links: [],
                    cosmetics: user.profile.showcaseCosmetics,
                  }}
                />
              </>
            )}

            {/* Member info */}
            <div className="my-4 h-px bg-surface-600" />
            <div className="flex items-center gap-6 text-xs text-zinc-500">
              <span>
                <span className="font-semibold text-zinc-400">Katılma Tarihi</span> {joinDate}
              </span>
              {user.premiumSince && (
                <span>
                  <span className="font-semibold text-zinc-400">Premium</span>{' '}
                  {new Date(user.premiumSince).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
                </span>
              )}
            </div>

            {/* Actions */}
            {!isSelf && (
              <div className="mt-5 flex gap-3">
                <button className="btn btn-primary flex items-center gap-1.5 text-sm">
                  <UserPlus size={14} />
                  Arkadaş Ekle
                </button>
                <button className="btn flex items-center gap-1.5 text-sm">
                  <MessageSquare size={14} />
                  Mesaj Gönder
                </button>
                <button
                  className="btn px-3 text-zinc-500 hover:text-red-400 hover:bg-red-500/15"
                  title="Şikayet Et"
                >
                  <ShieldAlert size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
