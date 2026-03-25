'use client';

import { cn } from '@/lib/utils';
import type { PremiumTier } from '@vortex/types';

export type BadgeType =
  | 'vortex_plus'
  | 'vortex_ultra'
  | 'early_supporter'
  | 'bug_hunter'
  | 'verified'
  | 'partner'
  | 'moderator'
  | 'booster'
  | 'developer'
  | 'contributor';

interface BadgeConfig {
  label: string;
  icon: React.ReactNode;
  bg: string;
  glow?: string;
}

const crownSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 20h20" /><path d="M2 20L5 8l7 5 5-8 5 15" />
  </svg>
);

const diamondSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3h12l4 6-10 13L2 9z" /><path d="M2 9h20" />
  </svg>
);

const starSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const shieldSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const boltSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const bugSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="8" y="6" width="8" height="14" rx="4" /><path d="M19 10h2M19 14h2M3 10h2M3 14h2M12 2v4" />
  </svg>
);

const codeSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
  </svg>
);

const checkSvg = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const BADGE_CONFIG: Record<BadgeType, BadgeConfig> = {
  vortex_plus: {
    label: 'Vortex Plus',
    icon: crownSvg,
    bg: 'bg-gradient-to-r from-brand-400 to-purple-500',
    glow: 'shadow-[0_0_8px_rgba(107,70,254,0.4)]',
  },
  vortex_ultra: {
    label: 'Vortex Ultra',
    icon: diamondSvg,
    bg: 'bg-gradient-to-r from-amber-400 to-orange-500',
    glow: 'shadow-[0_0_8px_rgba(244,185,66,0.5)]',
  },
  early_supporter: {
    label: 'Early Supporter',
    icon: starSvg,
    bg: 'bg-gradient-to-r from-pink-400 to-rose-500',
    glow: 'shadow-[0_0_8px_rgba(236,72,153,0.3)]',
  },
  bug_hunter: {
    label: 'Bug Hunter',
    icon: bugSvg,
    bg: 'bg-gradient-to-r from-green-400 to-emerald-500',
  },
  verified: {
    label: 'Verified',
    icon: checkSvg,
    bg: 'bg-gradient-to-r from-blue-400 to-cyan-500',
  },
  partner: {
    label: 'Partner',
    icon: shieldSvg,
    bg: 'bg-gradient-to-r from-indigo-400 to-blue-500',
    glow: 'shadow-[0_0_8px_rgba(99,102,241,0.3)]',
  },
  moderator: {
    label: 'Moderator',
    icon: shieldSvg,
    bg: 'bg-gradient-to-r from-yellow-400 to-amber-500',
  },
  booster: {
    label: 'Server Booster',
    icon: boltSvg,
    bg: 'bg-gradient-to-r from-pink-400 to-fuchsia-500',
    glow: 'shadow-[0_0_8px_rgba(232,121,249,0.3)]',
  },
  developer: {
    label: 'Developer',
    icon: codeSvg,
    bg: 'bg-gradient-to-r from-violet-400 to-purple-500',
  },
  contributor: {
    label: 'Contributor',
    icon: starSvg,
    bg: 'bg-gradient-to-r from-teal-400 to-cyan-500',
  },
};

interface PremiumBadgeProps {
  type: BadgeType;
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

export function PremiumBadge({ type, size = 'sm', showLabel = false, className }: PremiumBadgeProps) {
  const config = BADGE_CONFIG[type];
  if (!config) return null;

  return (
    <span
      title={config.label}
      className={cn(
        'inline-flex items-center gap-1 rounded-full text-white',
        config.bg,
        config.glow,
        size === 'sm' ? 'p-1' : 'px-2 py-0.5',
        showLabel && 'px-2 py-0.5',
        className,
      )}
    >
      {config.icon}
      {showLabel && (
        <span className="text-[10px] font-semibold tracking-wide">{config.label}</span>
      )}
    </span>
  );
}

/**
 * Resolves badge types from user data
 */
export function resolveBadges(
  premiumTier: PremiumTier | string,
  badges: string[],
): BadgeType[] {
  const result: BadgeType[] = [];
  if (premiumTier === 'VORTEX_ULTRA') result.push('vortex_ultra');
  else if (premiumTier === 'VORTEX_PLUS') result.push('vortex_plus');
  for (const b of badges) {
    if (b in BADGE_CONFIG && !result.includes(b as BadgeType)) {
      result.push(b as BadgeType);
    }
  }
  return result;
}

interface BadgeRowProps {
  premiumTier: PremiumTier | string;
  badges: string[];
  size?: 'sm' | 'md';
  className?: string;
}

export function BadgeRow({ premiumTier, badges, size = 'sm', className }: BadgeRowProps) {
  const resolved = resolveBadges(premiumTier, badges);
  if (resolved.length === 0) return null;

  return (
    <div className={cn('flex items-center gap-1 flex-wrap', className)}>
      {resolved.map((type) => (
        <PremiumBadge key={type} type={type} size={size} />
      ))}
    </div>
  );
}
