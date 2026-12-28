import { createContext, useContext, useState, type ReactNode } from 'react';

import type { Locale } from '@/lib/format/locale';

export type PreviewWidth = 'phone' | 'full';
export type PreviewState = { width: PreviewWidth; locale: Locale };
type PreviewContextValue = PreviewState & { set: (patch: Partial<PreviewState>) => void };

const PreviewContext = createContext<PreviewContextValue | null>(null);

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PreviewState>({ width: 'phone', locale: 'vi' });
  return (
    <PreviewContext.Provider
      value={{ ...state, set: (patch) => setState((s) => ({ ...s, ...patch })) }}
    >
      {children}
    </PreviewContext.Provider>
  );
}

export function usePreview() {
  const value = useContext(PreviewContext);
  if (!value) throw new Error('usePreview must be used inside PreviewProvider');
  return value;
}
