import * as React from 'react';

import { Text, type TextProps, type TextTone } from '@/components/ui/text';
import { formatDate, type DateStyle } from '@/lib/format/date';
import { formatDuration } from '@/lib/format/duration';
import { useLocale } from '@/lib/format/locale-context';
import type { Locale } from '@/lib/format/locale';
import { formatMoney } from '@/lib/format/money';
import { formatNumber } from '@/lib/format/number';
import { formatPercent } from '@/lib/format/percent';

/** A value with meaning. Amounts are integers in minor units (ARCHITECTURE.md §6). */
export type TypedValue =
  | { kind: 'money'; amount_minor: number; currency: string }
  | { kind: 'number'; value: number; unit?: string }
  | { kind: 'percent'; value: number }
  | { kind: 'date'; iso: string }
  | { kind: 'duration'; seconds: number };

type Sign = 'auto' | 'always';

/** -1, 0 or 1 for values that have a direction; 0 for dates and durations. */
export function signOf(value: TypedValue): -1 | 0 | 1 {
  switch (value.kind) {
    case 'money':
      return Math.sign(value.amount_minor) as -1 | 0 | 1;
    case 'number':
    case 'percent':
      return Math.sign(value.value) as -1 | 0 | 1;
    default:
      return 0;
  }
}

/** Gain for positive, loss for negative; zero and non-numeric kinds keep the given tone. */
export function toneForSign(value: TypedValue, fallback: TextTone = 'default'): TextTone {
  const s = signOf(value);
  return s > 0 ? 'gain' : s < 0 ? 'loss' : fallback;
}

export function formatTypedValue(
  value: TypedValue,
  { locale, sign = 'auto', dateStyle }: { locale: Locale; sign?: Sign; dateStyle?: DateStyle },
): string {
  switch (value.kind) {
    case 'money':
      return formatMoney(value, { locale, sign });
    case 'number': {
      const text = formatNumber(value, { locale });
      return sign === 'always' && value.value > 0 ? `+${text}` : text;
    }
    case 'percent':
      return formatPercent(value, { locale, sign });
    case 'date':
      return formatDate(value, { locale, style: dateStyle });
    case 'duration':
      return formatDuration(value, { locale });
  }
}

type ValueTextProps = Omit<TextProps, 'children'> & {
  value: TypedValue;
  /** 'always' puts + on positive amounts (deltas). */
  sign?: Sign;
  /** Colour gain/loss from the sign; overrides `tone` for non-zero values. */
  toneBySign?: boolean;
  dateStyle?: DateStyle;
};

/** Renders a typed value through lib/format in the owner's locale, with tabular digits. */
function ValueText({
  value,
  sign = 'auto',
  toneBySign = false,
  dateStyle,
  tone,
  ...props
}: ValueTextProps) {
  const locale = useLocale();
  const resolvedTone = toneBySign ? toneForSign(value, tone ?? 'default') : tone;
  return (
    <Text tabular tone={resolvedTone} {...props}>
      {formatTypedValue(value, { locale, sign, dateStyle })}
    </Text>
  );
}

export { ValueText };
export type { ValueTextProps };
