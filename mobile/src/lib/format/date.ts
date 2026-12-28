import { format, isValid, parseISO } from 'date-fns';
import { enUS, vi } from 'date-fns/locale';

import type { Locale } from './locale';

export type DateValue = { iso: string };
export type DateStyle = 'short' | 'long' | 'time' | 'datetime' | 'weekday';

const DATE_LOCALE = { en: enUS, vi };

const PATTERNS: Record<Locale, Record<DateStyle, string>> = {
  en: {
    short: 'd MMM',
    long: 'd MMM yyyy',
    time: 'HH:mm',
    datetime: 'd MMM yyyy, HH:mm',
    weekday: 'EEE d MMM',
  },
  vi: {
    short: 'd MMM',
    long: 'd MMM, yyyy',
    time: 'HH:mm',
    datetime: 'HH:mm, d MMM, yyyy',
    weekday: 'EEEE, d MMM',
  },
};

/**
 * Dates from the API are ISO strings. A date without a time ('2026-12-12')
 * is a calendar day in local time, never shifted by the time zone.
 */
export function formatDate(
  { iso }: DateValue,
  { locale, style = 'long' }: { locale: Locale; style?: DateStyle },
) {
  const date = parseISO(iso);
  if (!isValid(date)) throw new Error(`Not an ISO date: ${iso}`);
  return format(date, PATTERNS[locale][style], { locale: DATE_LOCALE[locale] });
}
