import { formatDate } from './date';
import { formatDuration } from './duration';
import { formatMoney, minorDigits } from './money';
import { formatNumber } from './number';
import { formatPercent } from './percent';

const MINUS = '−';
// Intl puts a narrow no-break space in some locales; compare on plain spaces.
const plain = (s: string) => s.replace(/[  ]/g, ' ');

describe('formatMoney', () => {
  it('treats VND minor units as đồng (zero decimals)', () => {
    expect(minorDigits('VND')).toBe(0);
    expect(plain(formatMoney({ amount_minor: 85000, currency: 'VND' }, { locale: 'vi' }))).toBe(
      '85.000 ₫',
    );
    expect(formatMoney({ amount_minor: 85000, currency: 'VND' }, { locale: 'en' })).toBe('₫85,000');
  });

  it('keeps cents for USD', () => {
    expect(formatMoney({ amount_minor: 411806, currency: 'USD' }, { locale: 'en' })).toBe(
      '$4,118.06',
    );
    expect(plain(formatMoney({ amount_minor: 411806, currency: 'USD' }, { locale: 'vi' }))).toBe(
      '4.118,06 US$',
    );
  });

  it('uses U+2212 for negatives, never a hyphen', () => {
    const text = formatMoney({ amount_minor: -1250000, currency: 'VND' }, { locale: 'vi' });
    expect(text.startsWith(MINUS)).toBe(true);
    expect(text).not.toContain('-');
  });

  it('shows + only when asked, never on zero', () => {
    expect(
      formatMoney({ amount_minor: 500, currency: 'USD' }, { locale: 'en', sign: 'always' }),
    ).toBe('+$5.00');
    expect(
      formatMoney({ amount_minor: 0, currency: 'USD' }, { locale: 'en', sign: 'always' }),
    ).toBe('$0.00');
  });

  it('rejects non-integer minor units', () => {
    expect(() => formatMoney({ amount_minor: 10.5, currency: 'USD' }, { locale: 'en' })).toThrow();
  });
});

describe('formatNumber and formatPercent', () => {
  it('formats per locale with a unit', () => {
    expect(formatNumber({ value: 1234.567, unit: 'km' }, { locale: 'en' })).toBe('1,234.57 km');
    expect(formatNumber({ value: 1234.5 }, { locale: 'vi' })).toBe('1.234,5');
    expect(formatNumber({ value: -3 }, { locale: 'en' })).toBe(`${MINUS}3`);
  });

  it('reads percent values as percentage points', () => {
    expect(formatPercent({ value: 12.5 }, { locale: 'en' })).toBe('12.5%');
    expect(plain(formatPercent({ value: 12.5 }, { locale: 'vi' }))).toBe('12,5%');
    expect(formatPercent({ value: -4 }, { locale: 'en', sign: 'always' })).toBe(`${MINUS}4%`);
  });
});

describe('formatDate', () => {
  it('keeps a date-only value on its calendar day', () => {
    expect(formatDate({ iso: '2026-12-01' }, { locale: 'en', style: 'long' })).toBe('1 Dec 2026');
    expect(formatDate({ iso: '2026-12-01' }, { locale: 'vi', style: 'short' })).toBe('1 thg 12');
  });

  it('formats times in 24 h', () => {
    expect(formatDate({ iso: '2026-12-12T08:05:00' }, { locale: 'en', style: 'time' })).toBe(
      '08:05',
    );
  });

  it('rejects invalid dates', () => {
    expect(() => formatDate({ iso: 'yesterday' }, { locale: 'en' })).toThrow();
  });
});

describe('formatDuration', () => {
  it('is compact in both languages', () => {
    expect(formatDuration({ seconds: 45 }, { locale: 'en' })).toBe('45 s');
    expect(formatDuration({ seconds: 3900 }, { locale: 'en' })).toBe('1 h 5 min');
    expect(formatDuration({ seconds: 7200 }, { locale: 'vi' })).toBe('2 giờ');
  });
});
