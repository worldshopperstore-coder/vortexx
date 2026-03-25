/** Voice & media control icons */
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

/** Microphone */
export function MicIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

/** Microphone muted — with slash */
export function MicOffIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
      <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

/** Headset / headphones */
export function HeadsetIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}

/** Headset muted — slash through */
export function HeadsetOffIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M21 12a9 9 0 0 0-9-9c-2.36 0-4.5.9-6.12 2.38" />
      <path d="M3 12v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3v3z" />
      <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}

/** Camera / video */
export function CameraIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  );
}

/** Camera off */
export function CameraOffIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3m3-3h6l2 3h4a2 2 0 0 1 2 2v9.34m-7.72-2.06A4 4 0 1 1 7.72 7.72" />
    </svg>
  );
}

/** Screen share */
export function ScreenShareIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <rect x="2" y="4" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="22" x2="16" y2="22" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <polyline points="8 11 12 7 16 11" />
      <line x1="12" y1="7" x2="12" y2="15" />
    </svg>
  );
}

/** Phone / call */
export function PhoneIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

/** Phone missed / end call */
export function PhoneOffIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.45 19.45 0 0 1-3.77-3.13M6.69 6.69A19.5 19.5 0 0 0 5.07 7.41a19.79 19.79 0 0 0-3.07 8.63 2 2 0 0 0 2 2.18H7a2 2 0 0 0 2-1.72c.127-.96.361-1.903.7-2.81a2 2 0 0 0-.45-2.11L8.09 9.91" />
      <line x1="23" y1="1" x2="1" y2="23" />
    </svg>
  );
}

/** Sound / volume speaker (voice channel area) */
export function SpeakerIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}

/** Sound muted */
export function SpeakerOffIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}
