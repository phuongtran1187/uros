import { CalendarDays } from 'lucide-react-native';
import * as React from 'react';
import { Platform, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { formatDate } from '@/lib/format/date';
import type { Locale } from '@/lib/format/locale';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

// DateField picks a calendar day. The value is an ISO day ('2026-12-29'), a
// local calendar day with no time zone. date-field.tsx (iOS, Android) and
// date-field.web.tsx share these props and this look.

export type DateFieldProps = {
  /** 'yyyy-mm-dd', or null when empty. */
  value: string | null;
  onChange: (isoDay: string) => void;
  placeholder: string;
  /** Names the field for screen readers and titles the iOS picker. */
  accessibilityLabel: string;
  accessibilityHint?: string;
  /** Closes the iOS picker; ignored elsewhere. */
  doneLabel?: string;
  minimumDate?: string;
  maximumDate?: string;
  invalid?: boolean;
  disabled?: boolean;
  nativeID?: string;
  className?: string;
};

/** '2026-12-29' → the local Date at midnight; never shifted by the time zone. */
export function dayToDate(isoDay: string): Date {
  const [y, m, d] = isoDay.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** A local Date → '2026-12-29'. */
export function dateToDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dayText(value: string | null, locale: Locale): string | null {
  return value ? formatDate({ iso: value }, { locale, style: 'long' }) : null;
}

/** The resting look of the field: formatted day or placeholder, and a calendar icon. */
export function DateFieldFace({
  text,
  placeholder,
  focused,
  invalid,
  disabled,
  className,
  children,
}: {
  text: string | null;
  placeholder: string;
  focused: boolean;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const style = useStyle();
  const { d } = useDensity();
  return (
    <View
      className={cn(
        style.control,
        d.input,
        'relative w-full min-w-0 flex-row items-center justify-between gap-2',
        focused && 'border-brand',
        focused && Platform.select({ web: 'ring-3 ring-brand-ring', default: '' }),
        invalid && 'border-loss',
        disabled && 'opacity-50',
        className,
      )}
    >
      <Text tone={text ? 'default' : 'tertiary'} numberOfLines={1} className="shrink">
        {text ?? placeholder}
      </Text>
      <Icon as={CalendarDays} className="size-4 text-fg-tertiary" aria-hidden />
      {children}
    </View>
  );
}
