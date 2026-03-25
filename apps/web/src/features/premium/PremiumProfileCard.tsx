'use client';

import { Crown, Zap, Sparkles, Frame } from 'lucide-react';
import { PremiumTier } from '@vortex/types';

interface ProfileCosmetics {
  avatarFrame: string | null;
  nameEffect: string | null;
  tagEffect: string | null;
  profileTheme: string | null;
  animatedName: boolean;
}

interface PremiumProfileCardProps {
  user: {
    id: string;
    displayName: string;
    username: string;
    tag: string;
    avatarKey: string | null;
    premiumTier: string;
    premiumSince: string | null;
    profile?: ProfileCosmetics | null;
  };
}

const TIER_BADGE: Record<string, { label: string; icon: typeof Crown; bg: string; text: string }> = {
  [PremiumTier.VORTEX_PLUS]: {
    label: 'Plus',
    icon: Zap,
    bg: 'bg-gradient-to-r from-brand-500 to-purple-500',
    text: 'text-white',
  },
  [PremiumTier.VORTEX_ULTRA]: {
    label: 'Ultra',
    icon: Crown,
    bg: 'bg-gradient-to-r from-yellow-400 to-orange-500',
    text: 'text-black',
  },
};

const THEME_CLASSES: Record<string, string> = {
  midnight: 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900',
  sunset: 'bg-gradient-to-br from-orange-950 via-red-950 to-pink-950',
  aurora: 'bg-gradient-to-br from-emerald-950 via-teal-950 to-cyan-950',
  galaxy: 'bg-gradient-to-br from-purple-950 via-violet-950 to-blue-950',
};

const NAME_EFFECT_CLASSES: Record<string, string> = {
  glow: 'drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]',
  rainbow: 'bg-gradient-to-r from-red-400 via-yellow-400 via-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent',
  fire: 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent',
  frost: 'bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 bg-clip-text text-transparent',
};

export function PremiumProfileCard({ user }: PremiumProfileCardProps) {
  const tier = user.premiumTier as PremiumTier;
  const isPremium = tier !== PremiumTier.NONE;
  const badge = TIER_BADGE[tier];
  const profile = user.profile;

  const themeClass = profile?.profileTheme ? THEME_CLASSES[profile.profileTheme] ?? '' : '';
  const nameEffectClass = profile?.nameEffect ? NAME_EFFECT_CLASSES[profile.nameEffect] ?? '' : '';

  return (
    <div
      className={`relative rounded-xl border border-surface-600 overflow-hidden ${
        themeClass || 'bg-surface-800'
      }`}
    >
      {/* Avatar with optional frame */}
      <div className="relative p-5">
        <div className="relative inline-block">
          <div className="h-20 w-20 rounded-full bg-surface-600 overflow-hidden">
            {user.avatarKey && (
              <img src={user.avatarKey} alt="" className="h-full w-full object-cover" />
            )}
          </div>

          {/* Avatar frame overlay */}
          {profile?.avatarFrame && (
            <div className="absolute -inset-1.5 pointer-events-none">
              <Frame size={88} className="text-brand-400 opacity-60" />
            </div>
          )}

          {/* Premium badge */}
          {badge && (
            <div
              className={`absolute -bottom-1 -right-1 flex items-center gap-0.5 rounded-full ${badge.bg} px-1.5 py-0.5`}
            >
              <badge.icon size={10} className={badge.text} />
              <span className={`text-[9px] font-bold ${badge.text}`}>{badge.label}</span>
            </div>
          )}
        </div>

        {/* Display name with effects */}
        <h3 className={`mt-3 text-xl font-bold text-white ${nameEffectClass}`}>
          {profile?.animatedName && isPremium && (
            <Sparkles size={14} className="inline mr-1 text-yellow-400 animate-pulse" />
          )}
          {user.displayName}
        </h3>

        <p className="text-sm text-zinc-400">
          @{user.username}
          <span className={profile?.tagEffect ? 'text-brand-400' : 'text-zinc-500'}>
            #{user.tag}
          </span>
        </p>

        {/* Premium since */}
        {isPremium && user.premiumSince && (
          <p className="mt-2 text-xs text-zinc-500">
            Premium since {new Date(user.premiumSince).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </p>
        )}
      </div>
    </div>
  );
}
