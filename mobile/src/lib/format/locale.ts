export const LOCALES = ['en', 'vi'] as const;
export type Locale = (typeof LOCALES)[number];

/** BCP 47 tags for Intl. Vietnamese uses '.' for thousands and ',' for decimals. */
export const INTL_LOCALE: Record<Locale, string> = { en: 'en-US', vi: 'vi-VN' };

const MINUS = '−';

/** Negatives at rest use U+2212, never a hyphen (ARCHITECTURE.md §6). */
export function withTrueMinus(text: string): string {
  return text.replace(/-/g, MINUS);
}
