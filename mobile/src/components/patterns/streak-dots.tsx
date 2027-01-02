import { Flame } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type StreakDotsProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  /** Days in the current streak; the flame lights up above zero. */
  current: number;
  /** One entry per day, oldest first; the last entry is today. At most 30 are shown. */
  lastDays: boolean[];
  /** The streak in words, e.g. "5 ngày liên tiếp". Also the screen-reader label. */
  label: string;
  /** Secondary line, e.g. "Dài nhất: 21 ngày". */
  caption?: string;
};

const MAX_DAYS = 30;

/** A habit streak: a flame, the streak in words, and one dot per recent day. */
function StreakDots({ current, lastDays, label, caption, className, ...props }: StreakDotsProps) {
  const days = lastDays.slice(-MAX_DAYS);
  return (
    <View
      accessible
      accessibilityLabel={caption ? `${label}. ${caption}` : label}
      className={cn('gap-2', className)}
      {...props}
    >
      <View className="flex-row items-center gap-1.5">
        <Icon
          as={Flame}
          className={cn('size-4', current > 0 ? 'text-warning' : 'text-fg-tertiary')}
        />
        <Text variant="label">{label}</Text>
        {caption ? (
          <Text variant="caption" tone="tertiary">
            · {caption}
          </Text>
        ) : null}
      </View>
      <View className="flex-row flex-wrap gap-1" aria-hidden>
        {days.map((done, i) => {
          const today = i === days.length - 1;
          return (
            <View
              key={i}
              className={cn(
                'size-2.5 rounded-full',
                done ? 'bg-brand' : 'bg-surface-3',
                today && !done && 'border border-brand bg-transparent',
              )}
            />
          );
        })}
      </View>
    </View>
  );
}

export { StreakDots };
export type { StreakDotsProps };
