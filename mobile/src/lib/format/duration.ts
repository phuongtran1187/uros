import type { Locale } from './locale';

export type DurationValue = { seconds: number };

const UNITS: Record<Locale, { h: string; min: string; s: string }> = {
  en: { h: 'h', min: 'min', s: 's' },
  vi: { h: 'giờ', min: 'phút', s: 'giây' },
};

/** Compact durations: '1 h 5 min', '45 s', '2 giờ'. Seconds show only under a minute. */
export function formatDuration({ seconds }: DurationValue, { locale }: { locale: Locale }): string {
  const u = UNITS[locale];
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total} ${u.s}`;
  const h = Math.floor(total / 3600);
  const m = Math.round((total % 3600) / 60);
  const parts = [h > 0 && `${h} ${u.h}`, m > 0 && `${m} ${u.min}`].filter(Boolean);
  return parts.join(' ');
}
