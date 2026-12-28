import { INTL_LOCALE, withTrueMinus, type Locale } from './locale';

export type Money = { amount_minor: number; currency: string };

export type MoneyFormat = {
  locale: Locale;
  /** 'always' shows + on gains (deltas); default shows only the minus. */
  sign?: 'auto' | 'always';
};

const formatters = new Map<string, Intl.NumberFormat>();

function formatterFor(locale: Locale, currency: string, sign: 'auto' | 'always') {
  const key = `${locale}|${currency}|${sign}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: 'currency',
      currency,
      signDisplay: sign === 'always' ? 'exceptZero' : 'auto',
    });
    formatters.set(key, f);
  }
  return f;
}

/** Minor units per currency, from Intl (VND 0, USD 2). */
export function minorDigits(currency: string): number {
  return (
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}

/** The one money formatter. Never rounds away minor units; never abbreviates. */
export function formatMoney(money: Money, { locale, sign = 'auto' }: MoneyFormat): string {
  if (!Number.isInteger(money.amount_minor)) {
    throw new Error(`amount_minor must be an integer, got ${money.amount_minor}`);
  }
  const major = money.amount_minor / 10 ** minorDigits(money.currency);
  return withTrueMinus(formatterFor(locale, money.currency, sign).format(major));
}
