import { createContext, useContext, type ReactNode } from 'react';

import type { Locale } from './locale';

const LocaleContext = createContext<Locale>('vi');

/** The display language for formatted values. The app sets it from the owner's language. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}
