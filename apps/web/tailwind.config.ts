import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand — Vortex purple
        brand: {
          50:  '#f0eeff',
          100: '#e4e0ff',
          200: '#ccc5ff',
          300: '#aa9dff',
          400: '#886aff',
          500: '#6B46FE', // Primary
          600: '#5a2eff',
          700: '#4e1df5',
          800: '#411acf',
          900: '#371aa9',
          950: '#210f72',
        },
        // Dark-mode surfaces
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
        // Premium / special
        premium: {
          gold:    '#f4b942',
          silver:  '#b0b7c3',
          diamond: '#7dd3fc',
          aurora:  '#a78bfa',
        },
        // Semantic
        success: '#3ba55d',
        warning: '#faa61a',
        danger:  '#ed4245',
        info:    '#5865F2',
        // Presence
        online:  '#3ba55d',
        idle:    '#faa61a',
        dnd:     '#ed4245',
        offline: '#747f8d',
      },
      fontFamily: {
        sans:    ['var(--font-geist-sans)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono:    ['var(--font-geist-mono)', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
        display: ['var(--font-outfit)', 'sans-serif'],
      },
      // Box shadows — layered depth
      boxShadow: {
        'glow-brand': '0 0 20px 4px rgba(107, 70, 254, 0.35)',
        'glow-gold':  '0 0 16px 3px rgba(244, 185, 66, 0.40)',
        'glow-sm':    '0 0 10px 2px rgba(107, 70, 254, 0.20)',
        'depth-lg':   '0 24px 48px rgba(0,0,0,0.45)',
        'depth-sm':   '0 4px 16px rgba(0,0,0,0.30)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.07)',
        'card':       '0 2px 12px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.05)',
        'modal':      '0 32px 64px rgba(0,0,0,0.60)',
      },
      // Blur tokens
      backdropBlur: {
        xs: '2px',
        premium: '24px',
      },
      // Animations
      animation: {
        'slide-up':    'slideUp 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down':  'slideDown 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-left':  'slideLeft 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in':     'fadeIn 0.18s ease-out',
        'scale-in':    'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'bounce-in':   'bounceIn 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'shimmer':     'shimmer 2s linear infinite',
        'glow-pulse':  'glowPulse 2.5s ease-in-out infinite',
        'float':       'float 3s ease-in-out infinite',
        'spin-slow':   'spin 3s linear infinite',
        'pulse-status':'pulseStatus 2s ease-in-out infinite',
        'aurora':      'aurora 6s ease-in-out infinite alternate',
      },
      keyframes: {
        slideUp:      { from: { opacity: '0', transform: 'translateY(10px)' },  to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown:    { from: { opacity: '0', transform: 'translateY(-10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideLeft:    { from: { opacity: '0', transform: 'translateX(10px)' },  to: { opacity: '1', transform: 'translateX(0)' } },
        fadeIn:       { from: { opacity: '0' }, to: { opacity: '1' } },
        scaleIn:      { from: { opacity: '0', transform: 'scale(0.92)' }, to: { opacity: '1', transform: 'scale(1)' } },
        bounceIn:     { from: { opacity: '0', transform: 'scale(0.75)' }, to: { opacity: '1', transform: 'scale(1)' } },
        shimmer:      {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        glowPulse:    {
          '0%, 100%': { boxShadow: '0 0 12px 2px rgba(107,70,254,0.25)' },
          '50%':      { boxShadow: '0 0 28px 6px rgba(107,70,254,0.55)' },
        },
        float:        {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-6px)' },
        },
        pulseStatus:  { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.45' } },
        aurora:       {
          '0%':   { backgroundPosition: '0% 50%', filter: 'hue-rotate(0deg)' },
          '100%': { backgroundPosition: '100% 50%', filter: 'hue-rotate(60deg)' },
        },
      },
      screens: { xs: '475px' },
      // Border radius system
      borderRadius: {
        'xl2': '1rem',
        'xl3': '1.25rem',
        'xl4': '1.5rem',
        'pill': '9999px',
      },
      // Z-index system
      zIndex: {
        'modal':    '200',
        'popover':  '150',
        'tooltip':  '140',
        'dropdown': '120',
        'overlay':  '100',
        'sticky':   '50',
        'float':    '30',
      },
    },
  },
  plugins: [],
};

export default config;

