import { palette } from './palette';

/** '#FF2D87' -> '255 45 135' */
function ch(hex: string): string {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
}

/** '#FF2D87', 0.12 -> 'rgba(255, 45, 135, 0.12)' */
function rgba(hex: string, alpha: number): string {
  return `rgba(${ch(hex).split(' ').join(', ')}, ${alpha})`;
}

const CHANNEL_TRIPLE = /^\d{1,3} \d{1,3} \d{1,3}$/;

/** '255 45 135' -> '#ff2d87'. Alpha-carrying tokens pass through unchanged. */
export function toHex(value: string): string {
  if (!CHANNEL_TRIPLE.test(value)) return value;
  return (
    '#' +
    value
      .split(' ')
      .map((n) => Number(n).toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Brand is identical in both themes — hover lightens to pink-400 either way. */
const brand = {
  '--brand': ch(palette.pink[500]),
  '--brand-hover': ch(palette.pink[400]),
  '--brand-pressed': ch(palette.pink[600]),
  '--brand-disabled': ch(palette.pink[300]),
  '--on-brand': ch(palette.zinc.white),
  '--brand-ring': rgba(palette.pink[500], 0.24),
} as const;

export const semanticTokens = {
  dark: {
    '--bg': ch(palette.zinc[950]),
    '--surface-1': ch(palette.zinc[900]),
    '--surface-2': ch(palette.zinc[800]),
    '--surface-3': ch(palette.zinc[700]),
    '--hairline': ch(palette.zinc[700]),
    '--fg': ch(palette.zinc[50]),
    '--fg-secondary': ch(palette.zinc[400]),
    '--fg-tertiary': ch(palette.zinc[500]),
    '--fg-disabled': ch(palette.zinc[600]),
    '--fg-inverse': ch(palette.zinc[950]),
    ...brand,
    '--brand-weak': rgba(palette.pink[500], 0.12),
    '--pnl-gain': ch(palette.emerald[500]),
    '--pnl-loss': ch(palette.rose[500]),
    '--pnl-gain-fg': ch(palette.emerald[400]),
    '--pnl-loss-fg': ch(palette.rose[400]),
    '--warning': ch(palette.amber[500]),
    '--info': ch(palette.blue[500]),
    '--gridline': rgba(palette.zinc.white, 0.04),
  },
  light: {
    '--bg': ch(palette.zinc.white),
    '--surface-1': ch(palette.zinc[50]),
    '--surface-2': ch(palette.zinc[100]),
    '--surface-3': ch(palette.zinc[200]),
    '--hairline': ch(palette.zinc[200]),
    '--fg': ch(palette.zinc[950]),
    '--fg-secondary': ch(palette.zinc[600]),
    '--fg-tertiary': ch(palette.zinc[500]),
    '--fg-disabled': ch(palette.zinc[400]),
    '--fg-inverse': ch(palette.zinc.white),
    ...brand,
    '--brand-weak': rgba(palette.pink[500], 0.1),
    '--pnl-gain': ch(palette.emerald[700]),
    '--pnl-loss': ch(palette.rose[700]),
    '--pnl-gain-fg': ch(palette.emerald[700]),
    '--pnl-loss-fg': ch(palette.rose[700]),
    '--warning': ch(palette.amber[700]),
    '--info': ch(palette.blue[700]),
    '--gridline': rgba(palette.zinc.black, 0.04),
  },
} as const;

export type Theme = keyof typeof semanticTokens;
