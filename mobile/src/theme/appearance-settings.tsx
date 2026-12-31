import { createContext, useContext, useState, type ReactNode } from 'react';

import { AppearanceProvider, DEFAULT_APPEARANCE, type Appearance } from './appearance';

type SetAppearance = (patch: Partial<Appearance>) => void;

const SetAppearanceContext = createContext<SetAppearance>(() => {});

/**
 * Holds the owner's appearance choice and applies it. Saving it on the
 * device is the app's job; this keeps it for the session.
 */
export function AppearanceSettingsProvider({
  initial = DEFAULT_APPEARANCE,
  children,
}: {
  initial?: Appearance;
  children: ReactNode;
}) {
  const [appearance, setAppearanceState] = useState(initial);
  const setAppearance: SetAppearance = (patch) => setAppearanceState((a) => ({ ...a, ...patch }));
  return (
    <SetAppearanceContext.Provider value={setAppearance}>
      <AppearanceProvider value={appearance}>{children}</AppearanceProvider>
    </SetAppearanceContext.Provider>
  );
}

export function useSetAppearance() {
  return useContext(SetAppearanceContext);
}
