import { Minus, TrendingDown, TrendingUp } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { TextTone } from '@/components/ui/text';
import { signOf, ValueText, type TypedValue } from '@/components/ui/value-text';
import { cn } from '@/lib/utils';

/** Whether a rise is good news (income, savings) or bad news (spending). */
export type DeltaPolarity = 'up-is-good' | 'up-is-bad';

type DeltaProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  value: TypedValue;
  polarity?: DeltaPolarity;
  size?: 'sm' | 'md';
};

/** The tone a change reads as: gain when it is good news, loss when bad, secondary at zero. */
export function deltaTone(value: TypedValue, polarity: DeltaPolarity = 'up-is-good'): TextTone {
  const s = signOf(value);
  if (s === 0) return 'secondary';
  return s > 0 === (polarity === 'up-is-good') ? 'gain' : 'loss';
}

const ICON_TONE: Partial<Record<TextTone, string>> = {
  gain: 'text-gain-fg',
  loss: 'text-loss-fg',
  secondary: 'text-fg-secondary',
};

/** A change with direction: arrow, signed value, coloured by whether it is good news. */
function Delta({ value, polarity = 'up-is-good', size = 'sm', className, ...props }: DeltaProps) {
  const tone = deltaTone(value, polarity);
  const s = signOf(value);
  return (
    <View className={cn('flex-row items-center gap-1', className)} {...props}>
      <Icon
        as={s > 0 ? TrendingUp : s < 0 ? TrendingDown : Minus}
        className={cn(size === 'sm' ? 'size-3.5' : 'size-4', ICON_TONE[tone])}
        aria-hidden
      />
      <ValueText
        value={value}
        sign="always"
        tone={tone}
        variant={size === 'sm' ? 'caption' : 'body'}
      />
    </View>
  );
}

export { Delta };
export type { DeltaProps };
