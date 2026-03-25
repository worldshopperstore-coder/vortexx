/** Navigation & channel icons */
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
  'aria-label': p.label,
});

/** Text channel — hash marks */
export function ChannelTextIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <line x1="9" y1="4" x2="7" y2="20" />
      <line x1="17" y1="4" x2="15" y2="20" />
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
    </svg>
  );
}

/** Voice channel — speaker wave */
export function ChannelVoiceIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M3 9v6h4l5 5V4L7 9H3z" />
      <path d="M17.07 6.93a10 10 0 0 1 0 10.14" />
      <path d="M14.14 9.86a5 5 0 0 1 0 4.27" />
    </svg>
  );
}

/** Announcement / megaphone */
export function ChannelAnnounceIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M18 8a6 6 0 0 1-6 6H6a6 6 0 0 1 0-12h6a6 6 0 0 1 6 6z" />
      <path d="M18 8l3-3" />
      <path d="M18 8l3 3" />
      <path d="M6 14v4" />
    </svg>
  );
}

/** Home / DM hub */
export function HomeIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" />
    </svg>
  );
}

/** Discover / compass */
export function DiscoverIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );
}

/** Server / shield-tower */
export function ServerIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

/** Add server — plus circle */
export function AddServerIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

/** Category / folder */
export function CategoryIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

/** Thread */
export function ThreadIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M9 7h10" />
      <path d="M9 12h6" />
      <path d="M9 17h4" />
      <path d="M4 7v14l4-3" />
    </svg>
  );
}

/** Search */
export function SearchIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

/** Settings / gear */
export function SettingsIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

/** Chevron right */
export function ChevronRightIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

/** Chevron down */
export function ChevronDownIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

/** Close / X */
export function CloseIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/** Plus */
export function PlusIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

/** More / ellipsis horizontal */
export function MoreIcon(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="5" cy="12" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}
