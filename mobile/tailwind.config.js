/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.tsx',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    fontSize: {
      'display-l': ['40px', { lineHeight: '48px', letterSpacing: '-0.8px' }],
      display:     ['32px', { lineHeight: '40px', letterSpacing: '-0.48px' }],
      title:       ['20px', { lineHeight: '28px', letterSpacing: '-0.1px' }],
      'body-l':    ['16px', { lineHeight: '24px' }],
      body:        ['14px', { lineHeight: '20px' }],
      caption:     ['12px', { lineHeight: '16px' }],
      overline:    ['11px', { lineHeight: '14px', letterSpacing: '0.66px' }],
    },
    fontWeight: {},
    borderRadius: {
      none: '0px',
      xs: '4px',
      sm: '8px',
      md: '12px',
      input: '10px',   // deliberately off-scale, per spec
      lg: '16px',      // cards
      xl: '20px',      // containers
      pill: '9999px',
      radius: '16px',  // shadcn/RNR alias for the card radius
    },
    transitionDuration: {
      DEFAULT: '180ms',
      fast: '120ms',   // button press feedback
      base: '180ms',   // hover / focus
      slow: '260ms',   // sheet transitions
    },
    transitionTimingFunction: {
      DEFAULT: 'cubic-bezier(0.2, 0.6, 0.2, 1)',
      out: 'cubic-bezier(0.2, 0.6, 0.2, 1)',
      'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
    boxShadow: {
      none: 'none',
      ring: '0 0 0 2px var(--brand-ring)',
    },
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: {
          1: 'rgb(var(--surface-1) / <alpha-value>)',
          2: 'rgb(var(--surface-2) / <alpha-value>)',
          3: 'rgb(var(--surface-3) / <alpha-value>)',
        },
        hairline: 'rgb(var(--hairline) / <alpha-value>)',
        gridline: 'var(--gridline)',
        fg: {
          DEFAULT: 'rgb(var(--fg) / <alpha-value>)',
          secondary: 'rgb(var(--fg-secondary) / <alpha-value>)',
          tertiary: 'rgb(var(--fg-tertiary) / <alpha-value>)',
          disabled: 'rgb(var(--fg-disabled) / <alpha-value>)',
          inverse: 'rgb(var(--fg-inverse) / <alpha-value>)',
        },
        brand: {
          DEFAULT: 'rgb(var(--brand) / <alpha-value>)',
          hover: 'rgb(var(--brand-hover) / <alpha-value>)',
          pressed: 'rgb(var(--brand-pressed) / <alpha-value>)',
          disabled: 'rgb(var(--brand-disabled) / <alpha-value>)',
          weak: 'var(--brand-weak)',
          ring: 'var(--brand-ring)',
        },
        'on-brand': 'rgb(var(--on-brand) / <alpha-value>)',
        gain: { DEFAULT: 'rgb(var(--pnl-gain) / <alpha-value>)', fg: 'rgb(var(--pnl-gain-fg) / <alpha-value>)' },
        loss: { DEFAULT: 'rgb(var(--pnl-loss) / <alpha-value>)', fg: 'rgb(var(--pnl-loss-fg) / <alpha-value>)' },
        warning: 'rgb(var(--warning) / <alpha-value>)',
        info: 'rgb(var(--info) / <alpha-value>)',

        // ── shadcn / React Native Reusables adapter ──────────────────
        // RNR components are written against shadcn's token vocabulary.
        // These are ALIASES onto the urOs variables — no new values, no new
        // CSS custom properties. urOs names stay canonical; if a component
        // says bg-primary it lands on --brand, same as bg-brand.
        background: 'rgb(var(--bg) / <alpha-value>)',
        foreground: 'rgb(var(--fg) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--surface-1) / <alpha-value>)',
          foreground: 'rgb(var(--fg) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'rgb(var(--surface-1) / <alpha-value>)',
          foreground: 'rgb(var(--fg) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--brand) / <alpha-value>)',
          foreground: 'rgb(var(--on-brand) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--surface-2) / <alpha-value>)',
          foreground: 'rgb(var(--fg) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--surface-2) / <alpha-value>)',
          foreground: 'rgb(var(--fg-secondary) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--surface-2) / <alpha-value>)',
          foreground: 'rgb(var(--fg) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'rgb(var(--pnl-loss) / <alpha-value>)',
          foreground: 'rgb(var(--on-brand) / <alpha-value>)',
        },
        border: 'rgb(var(--hairline) / <alpha-value>)',
        input: 'rgb(var(--surface-2) / <alpha-value>)',
        ring: 'var(--brand-ring)',
      },
      borderWidth: { DEFAULT: '0.5px' },
      opacity: { 12: '0.12' },
      fontFamily: {
        sans: ['HarmonyOS Sans'],
        'sans-medium': ['HarmonyOS Sans Medium'],
      },
    },
  },
  plugins: [],
};
