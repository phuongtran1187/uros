import { palette, type NeutralScale, type Scale, type Shade } from './palette';

// Tier 2 values: each appearance choice becomes a set of CSS variables.
// src/global.css holds the default set; the rest are applied at runtime.

export type Mode = 'dark' | 'light';
export const MODES = ['dark', 'light'] as const satisfies readonly Mode[];

export const ACCENTS = ['pink', 'violet', 'blue', 'teal', 'amber', 'zinc'] as const;
export type Accent = (typeof ACCENTS)[number];

export const NEUTRALS = ['zinc', 'slate', 'stone'] as const;
export type Neutral = (typeof NEUTRALS)[number];

export const RADII = { none: 0, sm: 8, md: 12, lg: 16, full: 24 } as const;
export type Radius = keyof typeof RADII;

export type CssVars = Record<`--${string}`, string | number>;

const ACCENT_SCALES: Record<Accent, Scale> = {
  pink: palette.pink,
  violet: palette.violet,
  blue: palette.blue,
  teal: palette.teal,
  amber: palette.amber,
  zinc: palette.zinc,
};

// The fill is the first shade where white text reaches 4.5:1, so primary
// buttons keep white labels. The vivid 500 shade is for tints and rings.
const FILL: Record<Accent, Shade> = {
  pink: 700,
  violet: 600,
  blue: 600,
  teal: 700,
  amber: 700,
  zinc: 500,
};

const NEUTRAL_SCALES: Record<Neutral, NeutralScale> = {
  zinc: palette.zinc,
  slate: palette.slate,
  stone: palette.stone,
};

const up = (shade: Shade) => Math.max(50, shade - 100) as Shade;
const down = (shade: Shade) => Math.min(900, shade + 100) as Shade;
const alpha = (hex: string, opacity: number) =>
  hex +
  Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();

export function accentVars(accent: Accent, mode: Mode): CssVars {
  const scale = ACCENT_SCALES[accent];
  const fill = FILL[accent];
  return {
    '--color-brand': scale[fill],
    '--color-brand-hover': scale[up(fill)],
    '--color-brand-pressed': scale[down(fill)],
    '--color-on-brand': palette.white,
    // Brand-coloured text and icons on the page background.
    '--color-brand-fg': mode === 'dark' ? scale[400] : scale[fill],
    '--color-brand-weak': alpha(scale[500], mode === 'dark' ? 0.16 : 0.12),
    '--color-brand-ring': alpha(scale[500], 0.32),
  };
}

export function neutralVars(neutral: Neutral, mode: Mode): CssVars {
  const n = NEUTRAL_SCALES[neutral];
  return mode === 'dark'
    ? {
        '--color-bg': n[950],
        '--color-surface-1': n[900],
        '--color-surface-2': n[800],
        '--color-surface-3': n[700],
        '--color-hairline': n[700],
        '--color-fg': n[50],
        '--color-fg-secondary': n[400],
        '--color-fg-tertiary': n[500],
        '--color-fg-disabled': n[600],
        '--color-fg-inverse': n[950],
      }
    : {
        '--color-bg': palette.white,
        '--color-surface-1': n[50],
        '--color-surface-2': n[100],
        '--color-surface-3': n[200],
        '--color-hairline': n[200],
        '--color-fg': n[950],
        '--color-fg-secondary': n[600],
        '--color-fg-tertiary': n[500],
        '--color-fg-disabled': n[400],
        '--color-fg-inverse': palette.white,
      };
}

/** Colours with meaning. They never follow the accent or the neutral. */
export function fixedVars(mode: Mode): CssVars {
  return mode === 'dark'
    ? {
        '--color-gain': palette.emerald[500],
        '--color-gain-fg': palette.emerald[400],
        '--color-loss': palette.rose[500],
        '--color-loss-fg': palette.rose[400],
        '--color-warning': palette.amber[500],
        '--color-info': palette.blue[500],
        '--color-gridline': '#FFFFFF0A',
      }
    : {
        '--color-gain': palette.emerald[700],
        '--color-gain-fg': palette.emerald[700],
        '--color-loss': palette.rose[700],
        '--color-loss-fg': palette.rose[700],
        '--color-warning': palette.amber[700],
        '--color-info': palette.blue[700],
        '--color-gridline': '#0000000A',
      };
}

export function radiusVars(radius: Radius): CssVars {
  return { '--radius': RADII[radius] };
}

export type ColorChoice = { accent: Accent; neutral: Neutral; radius: Radius };

/** Every runtime variable for one mode. */
export function themeVars(choice: ColorChoice, mode: Mode): CssVars {
  return {
    ...neutralVars(choice.neutral, mode),
    ...accentVars(choice.accent, mode),
    ...fixedVars(mode),
    ...radiusVars(choice.radius),
  };
}
