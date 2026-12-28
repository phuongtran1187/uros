import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';

// React Navigation styles native containers outside the className tree,
// so it needs literal colours. Keep in step with src/global.css.
export const THEME = {
  light: {
    background: '#ffffff',
    card: '#fafafa',
    text: '#09090b',
    border: '#e4e4e7',
    primary: '#ff2d87',
    notification: '#be123c',
  },
  dark: {
    background: '#09090b',
    card: '#18181b',
    text: '#fafafa',
    border: '#3f3f46',
    primary: '#ff2d87',
    notification: '#f43f5e',
  },
} as const;

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: { ...DefaultTheme, colors: { ...DefaultTheme.colors, ...THEME.light } },
  dark: { ...DarkTheme, colors: { ...DarkTheme.colors, ...THEME.dark } },
};
