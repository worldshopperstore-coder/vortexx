// @vortex/design-tokens
// Centralized design tokens for the Vortex platform
// Single source of truth — consumed by tailwind.config.ts, components, and runtime JS

// ─── Colors ───────────────────────────────────────────────────────────────────

export const colors = {
  brand: {
    50:  '#f0eeff',
    100: '#e4e0ff',
    200: '#ccc5ff',
    300: '#aa9dff',
    400: '#886aff',
    500: '#6B46FE',
    600: '#5a2eff',
    700: '#4e1df5',
    800: '#411acf',
    900: '#371aa9',
    950: '#210f72',
  },
  surface: {
    900: '#0e0f13',
    800: '#16181d',
    700: '#1c1e24',
    600: '#232530',
    500: '#2c2f3a',
    400: '#363945',
    300: '#4a4d5a',
    200: '#737680',
    100: '#b5b7bf',
    50:  '#dcddde',
  },
  premium: {
    gold:    '#f4b942',
    silver:  '#b0b7c3',
    diamond: '#7dd3fc',
    aurora:  '#a78bfa',
  },
  semantic: {
    success: '#3ba55d',
    warning: '#faa61a',
    danger:  '#ed4245',
    info:    '#5865F2',
  },
  presence: {
    online:  '#3ba55d',
    idle:    '#faa61a',
    dnd:     '#ed4245',
    offline: '#747f8d',
  },
} as const;

// ─── Spacing ──────────────────────────────────────────────────────────────────

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '40px',
} as const;

// ─── Layout ───────────────────────────────────────────────────────────────────

export const layout = {
  sidebarWidth: '72px',
  channelWidth: '240px',
  memberWidth: '240px',
  headerHeight: '48px',
  maxContentWidth: '1200px',
  mobileBreakpoint: '768px',
} as const;

// ─── Z-Index ──────────────────────────────────────────────────────────────────

export const zIndex = {
  modal:    200,
  popover:  150,
  tooltip:  140,
  dropdown: 120,
  overlay:  100,
  sticky:   50,
  float:    30,
} as const;

// ─── Border Radius ────────────────────────────────────────────────────────────

export const radii = {
  sm:   '4px',
  md:   '8px',
  lg:   '12px',
  xl:   '16px',
  xl2:  '20px',
  xl3:  '24px',
  full: '9999px',
} as const;

// ─── Shadows ──────────────────────────────────────────────────────────────────

export const shadows = {
  glowBrand: '0 0 20px 4px rgba(107, 70, 254, 0.35)',
  glowGold:  '0 0 16px 3px rgba(244, 185, 66, 0.40)',
  glowSm:    '0 0 10px 2px rgba(107, 70, 254, 0.20)',
  depthLg:   '0 24px 48px rgba(0,0,0,0.45)',
  depthSm:   '0 4px 16px rgba(0,0,0,0.30)',
  card:      '0 2px 12px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.05)',
  modal:     '0 32px 64px rgba(0,0,0,0.60)',
} as const;

// ─── Typography ───────────────────────────────────────────────────────────────

export const typography = {
  fontFamily: {
    sans:    'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
    mono:    'var(--font-geist-mono), Menlo, Monaco, Courier New, monospace',
    display: 'var(--font-outfit), sans-serif',
  },
  fontSize: {
    xs:  '11px',
    sm:  '13px',
    md:  '15px',
    lg:  '18px',
    xl:  '22px',
    '2xl': '28px',
    '3xl': '36px',
  },
} as const;

// ─── Animation Durations ──────────────────────────────────────────────────────

export const transitions = {
  fast:    '150ms',
  normal:  '200ms',
  slow:    '300ms',
  easing: {
    default: 'cubic-bezier(0.16, 1, 0.3, 1)',
    bounce:  'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    smooth:  'ease-in-out',
  },
} as const;

// ─── Premium Tiers ────────────────────────────────────────────────────────────

export const premiumColors = {
  NONE:         { primary: colors.surface[400], label: 'Free' },
  VORTEX_PLUS:  { primary: colors.brand[500],   label: 'Vortex+' },
  VORTEX_ULTRA: { primary: colors.premium.gold,  label: 'Vortex Ultra' },
} as const;

// ─── Verification Status ──────────────────────────────────────────────────────

export const verificationColors = {
  NONE:     { color: 'transparent', label: '' },
  VERIFIED: { color: '#60a5fa',     label: 'Doğrulanmış' },
  OFFICIAL: { color: '#3ba55d',     label: 'Resmi' },
  CREATOR:  { color: '#faa61a',     label: 'İçerik Üretici' },
} as const;

// ─── Server Boost Levels ──────────────────────────────────────────────────────

export const boostLevelColors = {
  0: { color: colors.surface[400], label: 'Seviye 0' },
  1: { color: '#f47fff',           label: 'Seviye 1' },
  2: { color: '#ff73fa',           label: 'Seviye 2' },
  3: { color: '#ff4edc',           label: 'Seviye 3' },
} as const;
