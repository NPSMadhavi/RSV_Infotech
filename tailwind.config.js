import { colors, ease } from './src/theme.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // Mobile-first. md = the desktop layout (≥821px), matching the original 820px breakpoint.
    screens: {
      xs: '421px',
      // consultation pop-up: bottom sheet below this, centred dialog above
      sm: '641px',
      md: '821px',
      // desktop navigation breakpoint: switch to compact hamburger below 1200px to prevent overlap
      nav: '1200px',
      xl: '1280px',
    },
    extend: {
      screens: {
        short: { raw: '(min-width: 821px) and (max-height: 860px)' },
        flip: { raw: '(hover: hover) and (min-width: 821px)' },
      },
      colors: {
        ink: colors.ink,
        'ink-2': colors.ink2,
        muted: colors.muted,
        accent: colors.accent,
        dot: colors.dot,
        panel: colors.panel,
        rim: colors.bowlRim,
        brand: { blue: colors.blue, orange: colors.orange, red: colors.red, sky: colors.bowlCore, white: '#f4f8ff' },
      },
      fontFamily: {
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif'],
      },
      spacing: {
        gut: 'var(--gut)',
      },
      transitionTimingFunction: {
        brand: ease,
      },
      keyframes: {
        navin: { to: { opacity: '1', transform: 'none' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        navin: `navin .9s ${ease} .15s forwards`,
        'spin-slow': 'spin-slow 26s linear infinite',
      },
    },
  },
  plugins: [],
};
