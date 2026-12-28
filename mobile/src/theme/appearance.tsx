import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react';
import { Uniwind } from 'uniwind';

import { DENSITY_TOKENS, type Density } from './density';
import { MODES, themeVars, type Accent, type Mode, type Neutral, type Radius } from './presets';
import { STYLE_TOKENS, type StyleName } from './style';

export type Appearance = {
  mode: Mode;
  accent: Accent;
  neutral: Neutral;
  radius: Radius;
  style: StyleName;
  density: Density;
};

export const DEFAULT_APPEARANCE: Appearance = {
  mode: 'dark',
  accent: 'pink',
  neutral: 'zinc',
  radius: 'md',
  style: 'soft',
  density: 'comfortable',
};

const AppearanceContext = createContext<Appearance>(DEFAULT_APPEARANCE);

/**
 * Applies the owner's appearance. Mode is the Uniwind theme; accent, neutral
 * and radius are CSS variables written to both themes (Uniwind keeps runtime
 * variables per theme); style and density are class maps read through hooks.
 */
export function AppearanceProvider({
  value,
  children,
}: {
  value: Appearance;
  children: ReactNode;
}) {
  const { mode, accent, neutral, radius } = value;

  useLayoutEffect(() => {
    Uniwind.setTheme(mode);
  }, [mode]);

  useLayoutEffect(() => {
    for (const m of MODES) Uniwind.updateCSSVariables(m, themeVars({ accent, neutral, radius }, m));
  }, [accent, neutral, radius]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  return useContext(AppearanceContext);
}

/** Radius-independent shape and surface classes for the active style. */
export function useStyle() {
  return STYLE_TOKENS[useAppearance().style];
}

export function useDensity() {
  const { density } = useAppearance();
  return { density, d: DENSITY_TOKENS[density] };
}

/** Literal colours for things outside the className tree (navigation, SVG). */
export function resolvedColors(appearance: Appearance) {
  return themeVars(appearance, appearance.mode) as Record<`--color-${string}`, string>;
}
