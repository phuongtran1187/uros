import * as React from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { ValueText, type TypedValue } from '@/components/ui/value-text';
import { cn } from '@/lib/utils';
import { TONE_CLASSES, type Tone } from '@/theme/tones';

export type ChartLegendItem = { label: string; tone: Tone; value?: TypedValue };

type ChartLegendProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  items: ChartLegendItem[];
  /** 'row' wraps items side by side; 'column' lists them with values on the right. */
  layout?: 'row' | 'column';
};

/** Swatch + label (+ value) for each chart series. */
function ChartLegend({ items, layout = 'row', className, ...props }: ChartLegendProps) {
  const column = layout === 'column';
  return (
    <View
      className={cn(column ? 'gap-2' : 'flex-row flex-wrap gap-x-4 gap-y-2', className)}
      {...props}
    >
      {items.map((item, i) => (
        <View key={i} className={cn('flex-row items-center gap-2', column && 'justify-between')}>
          <View className="min-w-0 shrink flex-row items-center gap-2">
            <View
              className={cn('size-2.5 rounded-full', TONE_CLASSES[item.tone].solid)}
              aria-hidden
            />
            <Text variant="caption" tone="secondary" numberOfLines={1} className="shrink">
              {item.label}
            </Text>
          </View>
          {item.value ? <ValueText value={item.value} variant="caption" /> : null}
        </View>
      ))}
    </View>
  );
}

export { ChartLegend };
export type { ChartLegendProps };
