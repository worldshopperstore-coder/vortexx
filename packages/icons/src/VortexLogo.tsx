import type { IconProps } from './types';

/**
 * Vortex brand logo — stylized V with orbital swirl.
 * Uses gradient; safe for single or multiple instances via uniqueId.
 */
export function VortexLogo({ size = 40, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-label="Vortex"
    >
      <defs>
        <linearGradient id="vx-logo-g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#6B46FE" />
        </linearGradient>
      </defs>
      {/* Outer V */}
      <path
        d="M6 10L24 40L42 10"
        stroke="url(#vx-logo-g)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner V */}
      <path
        d="M14 10L24 30L34 10"
        stroke="url(#vx-logo-g)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {/* Swirl dot */}
      <circle cx="24" cy="40" r="3.5" fill="url(#vx-logo-g)" />
    </svg>
  );
}

/** Compact wordmark icon (square safe) */
export function VortexMark({ size = 32, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <rect width="32" height="32" rx="10" fill="url(#vx-mark-g)" />
      <path
        d="M7 9L16 25L25 9"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 9L16 19L21 9"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      />
      <defs>
        <linearGradient id="vx-mark-g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5a2eff" />
        </linearGradient>
      </defs>
    </svg>
  );
}
