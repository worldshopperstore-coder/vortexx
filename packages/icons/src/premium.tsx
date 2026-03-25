/** Premium / monetization icons */
import type { IconProps } from './types';

const base = (p: IconProps) => ({
  width: p.size ?? 20,
  height: p.size ?? 20,
  viewBox: '0 0 24 24' as const,
  fill: 'none' as const,
  stroke: p.color ?? 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: p.className,
});

/** Crown — premium tier indicator */
export function CrownIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M2 20h20" />
      <path d="M2 20L5 8l7 5 5-8 5 15" />
    </svg>
  );
}

/** Diamond — Vortex Nitro */
export function DiamondIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M6 3h12l4 6-10 13L2 9z" />
      <path d="M2 9h20" />
      <path d="M6 3l4 6M18 3l-4 6" />
    </svg>
  );
}

/** Lightning bolt — Boost */
export function BoostIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

/** Star — featured / rare */
export function StarIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

/** Sparkle — premium cosmetic effect */
export function SparkleIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}

/** Rocket — launch / upgrade */
export function RocketIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

/** Gift / giveaway */
export function GiftIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

/** Shop / store */
export function ShopIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

/** Shield — server protection / safety */
export function ShieldIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/** Palette — cosmetic / theme */
export function PaletteIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c.83 0 1.5-.67 1.5-1.5a1.5 1.5 0 0 0-.38-1.01 1.5 1.5 0 0 1 1.13-2.49H16a4 4 0 0 0 4-4c0-4.97-3.58-9-8-9z" />
    </svg>
  );
}
