import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';

import { resolvedColors, type Appearance } from '@/theme/appearance';

/** React Navigation styles native containers outside the className tree. */
export function navTheme(appearance: Appearance): Theme {
  const c = resolvedColors(appearance);
  const base = appearance.mode === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c['--color-brand'],
      background: c['--color-bg'],
      card: c['--color-surface-1'],
      text: c['--color-fg'],
      border: c['--color-hairline'],
      notification: c['--color-loss'],
    },
  };
}
