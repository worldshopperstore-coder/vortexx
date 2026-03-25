'use client';

import { cn } from '@/lib/utils';
import type { PremiumTier } from '@vortex/types';

export type TagStyle = 'default' | 'gradient' | 'gold' | 'holographic';

export function resolveTagStyle(premiumTier: PremiumTier | string): TagStyle {
  if (premiumTier === 'VORTEX_ULTRA') return 'holographic';
  if (premiumTier === 'VORTEX_PLUS') return 'gradient';
  return 'default';
}

const tagStyles: Record<TagStyle, string> = {
  default: 'text-zinc-600',
  gradient: 'text-gradient-aurora font-medium',
  gold: 'text-gradient-gold font-medium',
  holographic: 'text-shimmer font-medium',
};

interface PremiumTagProps {
  tag: string;
  premiumTier: PremiumTier | string;
  style?: TagStyle;
  className?: string;
}

export function PremiumTag({ tag, premiumTier, style, className }: PremiumTagProps) {
  const resolvedStyle = style ?? resolveTagStyle(premiumTier);

  return (
    <span className={cn('text-[10px]', tagStyles[resolvedStyle], className)}>
      #{tag}
    </span>
  );
}
