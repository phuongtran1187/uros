import * as React from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { ValueText, type TypedValue } from '@/components/ui/value-text';
import { cn } from '@/lib/utils';
import { TONE_CLASSES, type Tone } from '@/theme/tones';

import { Delta, type DeltaPolarity } from './delta';

type StatProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  label: string;
  value: TypedValue;
  /** Change against the previous period. */
  delta?: TypedValue;
  deltaPolarity?: DeltaPolarity;
  /** Colours the value; neutral keeps the default text colour. */
  tone?: Tone;
  caption?: string;
  size?: 'md' | 'lg';
};

/** A labelled headline number with an optional change and caption. */
function Stat({
  label,
  value,
  delta,
  deltaPolarity,
  tone,
  caption,
  size = 'md',
  className,
  ...props
}: StatProps) {
  return (
    <View className={cn('min-w-0 gap-1', className)} {...props}>
      <Text variant="caption" tone="secondary" numberOfLines={2}>
        {label}
      </Text>
      <ValueText
        value={value}
        variant={size === 'lg' ? 'display' : 'title'}
        tone={tone && tone !== 'neutral' ? TONE_CLASSES[tone].text : 'default'}
      />
      {delta || caption ? (
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
          {delta ? <Delta value={delta} polarity={deltaPolarity} /> : null}
          {caption ? (
            <Text variant="caption" tone="tertiary">
              {caption}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export { Stat };
export type { StatProps };
