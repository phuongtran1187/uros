import { LOCALE_TAG, type Language } from '@/i18n';

export type Currency = 'USD' | 'VND';

const MINOR_DIGITS: Record<Currency, number> = { USD: 2, VND: 0 };

const MINUS = '−';
const PLUS = '+';

type FormatOptions = {
  signed?: boolean;
};

export function formatMoney(
  amountMinor: number,
  currency: Currency,
  language: Language,
  { signed = false }: FormatOptions = {}
): string {
  const digits = MINOR_DIGITS[currency];
  const major = Math.abs(amountMinor) / 10 ** digits;

  // Format the ABSOLUTE value, then prepend our own sign. Intl's negative sign
  // differs per locale and is not guaranteed to be U+2212, which the spec
  // requires — so we never let Intl produce it.
  const body = new Intl.NumberFormat(LOCALE_TAG[language], {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(major);

  if (amountMinor < 0) return MINUS + body;
  if (signed && amountMinor > 0) return PLUS + body;
  return body;
}

/** Percentages, e.g. transaction deltas. Same sign rules. */
export function formatPercent(
  value: number,
  language: Language,
  { signed = false }: FormatOptions = {}
): string {
  const body = new Intl.NumberFormat(LOCALE_TAG[language], {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(value));

  if (value < 0) return MINUS + body;
  if (signed && value > 0) return PLUS + body;
  return body;
}

/** Metadata separator from the glyph allowlist: `Checking · 4821`. */
export const SEPARATOR = '·';

export function withMeta(...parts: (string | number | undefined)[]): string {
  return parts.filter(Boolean).join(` ${SEPARATOR} `);
}
