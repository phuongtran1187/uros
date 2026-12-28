import { INTL_LOCALE, withTrueMinus, type Locale } from './locale';

/** Percentage points: { value: 12.5 } is 12.5 %. */
export type PercentValue = { value: number };

export function formatPercent(
  { value }: PercentValue,
  {
    locale,
    sign = 'auto',
    maxDecimals = 1,
  }: { locale: Locale; sign?: 'auto' | 'always'; maxDecimals?: number },
): string {
  return withTrueMinus(
    new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: 'percent',
      maximumFractionDigits: maxDecimals,
      signDisplay: sign === 'always' ? 'exceptZero' : 'auto',
    }).format(value / 100),
  );
}
