'use client';

import { cn } from '@/lib/utils';
import type { PremiumTier } from '@vortex/types';

export type NameEffect = 'none' | 'gradient' | 'gold' | 'shimmer' | 'aurora';

/**
 * Resolves which name effect to use based on premium tier and user preference.
 */
export function resolveNameEffect(
  premiumTier: PremiumTier | string,
  preferredEffect?: NameEffect,
): NameEffect {
  if (premiumTier === 'VORTEX_ULTRA') return preferredEffect ?? 'shimmer';
  if (premiumTier === 'VORTEX_PLUS') return preferredEffect === 'gold' ? 'gold' : 'gradient';
  return 'none';
}

const effectStyles: Record<NameEffect, string> = {
  none: '',
  gradient: 'text-gradient-aurora',
  gold: 'text-gradient-gold',
  shimmer: 'text-shimmer',
  aurora: 'text-gradient-aurora animate-aurora',
};

interface PremiumNameProps {
  name: string;
  premiumTier: PremiumTier | string;
  effect?: NameEffect;
  tag?: string;
  roleColor?: string | null;
  className?: string;
  onClick?: () => void;
}

export function PremiumName({
  name,
  premiumTier,
  effect,
  tag,
  roleColor,
  className,
  onClick,
}: PremiumNameProps) {
  const resolvedEffect = effect ?? resolveNameEffect(premiumTier);
  const isPremium = resolvedEffect !== 'none';

  return (
    <span
      className={cn('font-semibold cursor-pointer hover:underline', className)}
      onClick={onClick}
    >
      <span
        className={cn(isPremium ? effectStyles[resolvedEffect] : '')}
        style={!isPremium && roleColor ? { color: roleColor } : undefined}
      >
        {name}
      </span>
      {tag && (
        <span className="ml-0.5 text-[10px] font-normal text-zinc-600">#{tag}</span>
      )}
    </span>
  );
}
