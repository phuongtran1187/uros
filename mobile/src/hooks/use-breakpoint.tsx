import { createContext, useContext, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';

export type Breakpoint = 'phone' | 'tablet' | 'desktop';

/** phone < 768 ≤ tablet < 1200 ≤ desktop (points on native, CSS pixels on web). */
export function breakpointFor(width: number): Breakpoint {
  if (width < 768) return 'phone';
  if (width < 1200) return 'tablet';
  return 'desktop';
}

const BreakpointOverride = createContext<Breakpoint | undefined>(undefined);

/**
 * Forces a breakpoint for everything inside, whatever the window width.
 * The preview uses it to show phone layouts in a desktop browser.
 */
export function BreakpointProvider({
  value,
  children,
}: {
  value: Breakpoint | undefined;
  children: ReactNode;
}) {
  return <BreakpointOverride.Provider value={value}>{children}</BreakpointOverride.Provider>;
}

/** The window's breakpoint. Layouts read it; patterns and blocks never do. */
export function useBreakpoint(): Breakpoint {
  const override = useContext(BreakpointOverride);
  const { width } = useWindowDimensions();
  return override ?? breakpointFor(width);
}
