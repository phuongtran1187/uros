import { vars } from 'nativewind';
import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

import { DensityContext, type Density } from './density';
import { semanticTokens, type Theme } from './tokens';

export type { Theme };

const THEMES: Record<Theme, ReturnType<typeof vars>> = {
  dark: vars(semanticTokens.dark),
  light: vars(semanticTokens.light),
};

const ThemeContext = createContext<Theme>('dark');

/** Components that need to branch on theme rather than just consume a token. */
export function useTheme() {
  return useContext(ThemeContext);
}

type ThemeProviderProps = {
  theme?: Theme;
  density?: Density;
  children: ReactNode;
};

export function ThemeProvider({
  theme = 'dark',
  density = 'comfortable',
  children,
}: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={theme}>
      <DensityContext.Provider value={density}>
        <View style={THEMES[theme]} className="flex-1 bg-bg">
          {children}
        </View>
      </DensityContext.Provider>
    </ThemeContext.Provider>
  );
}
