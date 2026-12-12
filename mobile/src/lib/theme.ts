import { semanticTokens, toHex, type Theme } from '@/theme/tokens';

type NavTheme = {
  dark: boolean;
  colors: {
    primary: string;
    background: string;
    card: string;
    text: string;
    border: string;
    notification: string;
  };
};

function navTheme(theme: Theme): NavTheme {
  const t = semanticTokens[theme];
  return {
    dark: theme === 'dark',
    colors: {
      primary: toHex(t['--brand']),
      background: toHex(t['--bg']),
      card: toHex(t['--surface-1']),
      text: toHex(t['--fg']),
      border: toHex(t['--hairline']),
      notification: toHex(t['--pnl-loss']),
    },
  };
}

export const NAV_THEME: Record<Theme, NavTheme> = {
  dark: navTheme('dark'),
  light: navTheme('light'),
};

/** Escape hatch for anything else that needs a literal instead of a class. */
export const THEME = {
  dark: Object.fromEntries(
    Object.entries(semanticTokens.dark).map(([k, v]) => [k.replace('--', ''), toHex(v)])
  ),
  light: Object.fromEntries(
    Object.entries(semanticTokens.light).map(([k, v]) => [k.replace('--', ''), toHex(v)])
  ),
} as const;
