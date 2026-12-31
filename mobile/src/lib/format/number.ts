import { INTL_LOCALE, withTrueMinus, type Locale } from './locale';

export type NumberValue = { value: number; unit?: string };

export function formatNumber(
  { value, unit }: NumberValue,
  { locale, maxDecimals = 2 }: { locale: Locale; maxDecimals?: number },
): string {
  const text = new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: maxDecimals,
  }).format(value);
  return withTrueMinus(unit ? `${text} ${unit}` : text);
}
