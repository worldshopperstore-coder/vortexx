'use client';

import { cn } from '@/lib/utils';
import type { PremiumTier } from '@vortex/types';

export type FrameStyle = 'none' | 'glow' | 'gold-ring' | 'aurora-ring' | 'diamond-ring' | 'fire';

/**
 * Resolve avatar frame based on premium tier
 */
export function resolveFrame(premiumTier: PremiumTier | string, preferred?: FrameStyle): FrameStyle {
  if (premiumTier === 'VORTEX_ULTRA') return preferred ?? 'aurora-ring';
  if (premiumTier === 'VORTEX_PLUS') return preferred ?? 'glow';
  return 'none';
}

const frameClasses: Record<FrameStyle, string> = {
  none: '',
  glow: 'ring-2 ring-brand-500/60 shadow-[0_0_12px_rgba(107,70,254,0.35)]',
  'gold-ring': 'ring-2 ring-premium-gold/70 shadow-[0_0_14px_rgba(244,185,66,0.4)]',
  'aurora-ring': '',
  'diamond-ring': 'ring-2 ring-premium-diamond/60 shadow-[0_0_14px_rgba(125,211,252,0.35)]',
  fire: '',
};

interface AvatarFrameProps {
  frame: FrameStyle;
  size: number;
  children: React.ReactNode;
  className?: string;
}

export function AvatarFrame({ frame, size, children, className }: AvatarFrameProps) {
  if (frame === 'none') {
    return <div className={className}>{children}</div>;
  }

  // Aurora ring uses animated gradient border
  if (frame === 'aurora-ring') {
    const outerSize = size + 6;
    return (
      <div
        className={cn('relative flex-shrink-0', className)}
        style={{ width: outerSize, height: outerSize }}
      >
        {/* Animated gradient ring */}
        <div
          className="absolute inset-0 rounded-full animate-spin-slow"
          style={{
            background: 'conic-gradient(from 0deg, #a78bfa, #6B46FE, #38bdf8, #a78bfa)',
            padding: 3,
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
          }}
        />
        {/* Glow layer */}
        <div
          className="absolute inset-0 rounded-full animate-glow-pulse opacity-50"
          style={{
            background: 'conic-gradient(from 0deg, #a78bfa33, #6B46FE33, #38bdf833, #a78bfa33)',
            filter: 'blur(6px)',
          }}
        />
        {/* Avatar centered */}
        <div
          className="absolute rounded-full overflow-hidden"
          style={{ top: 3, left: 3, width: size, height: size }}
        >
          {children}
        </div>
      </div>
    );
  }

  // Fire ring uses animated orange/red gradient
  if (frame === 'fire') {
    const outerSize = size + 6;
    return (
      <div
        className={cn('relative flex-shrink-0', className)}
        style={{ width: outerSize, height: outerSize }}
      >
        <div
          className="absolute inset-0 rounded-full animate-spin-slow"
          style={{
            background: 'conic-gradient(from 0deg, #f97316, #ef4444, #f59e0b, #f97316)',
            padding: 3,
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
            animationDuration: '3s',
          }}
        />
        <div
          className="absolute inset-0 rounded-full opacity-40"
          style={{
            background: 'conic-gradient(from 0deg, #f9731633, #ef444433, #f59e0b33, #f9731633)',
            filter: 'blur(8px)',
            animation: 'glowPulse 1.5s ease-in-out infinite',
          }}
        />
        <div
          className="absolute rounded-full overflow-hidden"
          style={{ top: 3, left: 3, width: size, height: size }}
        >
          {children}
        </div>
      </div>
    );
  }

  // Simple ring frames
  return (
    <div
      className={cn('rounded-full', frameClasses[frame], className)}
      style={{ padding: 3 }}
    >
      <div className="rounded-full overflow-hidden" style={{ width: size, height: size }}>
        {children}
      </div>
    </div>
  );
}
