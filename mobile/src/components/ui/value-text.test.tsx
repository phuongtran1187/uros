import { render, screen } from '@testing-library/react-native';

import { LocaleProvider } from '@/lib/format/locale-context';

import { formatTypedValue, signOf, toneForSign, ValueText, type TypedValue } from './value-text';

const money = (amount_minor: number): TypedValue => ({
  kind: 'money',
  amount_minor,
  currency: 'USD',
});

describe('signOf / toneForSign', () => {
  it('maps the sign to gain, loss or the fallback', () => {
    expect(toneForSign(money(500))).toBe('gain');
    expect(toneForSign(money(-500))).toBe('loss');
    expect(toneForSign(money(0))).toBe('default');
    expect(toneForSign(money(0), 'secondary')).toBe('secondary');
  });

  it('has no direction for dates and durations', () => {
    expect(signOf({ kind: 'date', iso: '2026-12-12' })).toBe(0);
    expect(toneForSign({ kind: 'duration', seconds: 90 })).toBe('default');
  });

  it('reads numbers and percents by sign', () => {
    expect(toneForSign({ kind: 'percent', value: -3 })).toBe('loss');
    expect(toneForSign({ kind: 'number', value: 2 })).toBe('gain');
  });
});

describe('formatTypedValue', () => {
  it('adds + on positives only when sign is always', () => {
    expect(formatTypedValue(money(1050), { locale: 'en', sign: 'always' })).toContain('+');
    expect(formatTypedValue(money(1050), { locale: 'en' })).not.toContain('+');
    expect(formatTypedValue({ kind: 'number', value: 4 }, { locale: 'en', sign: 'always' })).toBe(
      '+4',
    );
    expect(formatTypedValue({ kind: 'number', value: 0 }, { locale: 'en', sign: 'always' })).toBe(
      '0',
    );
  });

  it('uses the true minus', () => {
    expect(formatTypedValue({ kind: 'percent', value: -2 }, { locale: 'en' })).toContain('−');
  });
});

describe('ValueText', () => {
  it('renders the formatted value in the locale', async () => {
    await render(
      <LocaleProvider locale="vi">
        <ValueText value={{ kind: 'number', value: 1234.5 }} />
      </LocaleProvider>,
    );
    expect(screen.getByText('1.234,5')).toBeTruthy();
  });
});
