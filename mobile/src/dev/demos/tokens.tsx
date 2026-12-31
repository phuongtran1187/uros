import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { useLocale } from '@/lib/format/locale-context';
import { formatMoney } from '@/lib/format/money';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

import { Demo } from '../preview-screen';

// Full class names: Tailwind only finds complete strings in the source.
const SURFACES = [
  ['bg', 'bg-bg'],
  ['surface-1', 'bg-surface-1'],
  ['surface-2', 'bg-surface-2'],
  ['surface-3', 'bg-surface-3'],
  ['brand', 'bg-brand'],
  ['brand-weak', 'bg-brand-weak'],
  ['gain', 'bg-gain'],
  ['loss', 'bg-loss'],
  ['warning', 'bg-warning'],
  ['info', 'bg-info'],
] as const;

const TEXT = [
  ['fg', 'text-fg'],
  ['fg-secondary', 'text-fg-secondary'],
  ['fg-tertiary', 'text-fg-tertiary'],
  ['fg-disabled', 'text-fg-disabled'],
  ['brand-fg', 'text-brand-fg'],
  ['gain-fg', 'text-gain-fg'],
  ['loss-fg', 'text-loss-fg'],
] as const;

const TYPE = [
  ['display-l', 'text-display-l font-sans-medium'],
  ['display', 'text-display font-sans-medium'],
  ['title', 'text-title font-sans-medium'],
  ['body-l', 'text-body-l'],
  ['body', 'text-body'],
  ['caption', 'text-caption'],
  ['overline', 'text-overline font-sans-medium uppercase'],
] as const;

const RADII = [
  ['sm', 'rounded-sm'],
  ['md', 'rounded-md'],
  ['lg', 'rounded-lg'],
  ['xl', 'rounded-xl'],
] as const;

export function TokensDemo() {
  const locale = useLocale();
  const style = useStyle();
  const { d } = useDensity();
  return (
    <>
      <Demo label="Surfaces and fills">
        {SURFACES.map(([name, cls]) => (
          <View key={name} className="items-center gap-1">
            <View className={cn('size-12 rounded-md border border-hairline', cls)} />
            <Text className="text-caption text-fg-secondary">{name}</Text>
          </View>
        ))}
      </Demo>
      <Demo label="Text colours" className="flex-col items-start gap-1">
        {TEXT.map(([name, cls]) => (
          <Text key={name} className={cn('text-body', cls)}>
            {name} · Tiền ăn trưa
          </Text>
        ))}
      </Demo>
      <Demo label="Type scale" className="flex-col items-start gap-1">
        {TYPE.map(([name, cls]) => (
          <Text key={name} className={cn('text-fg', cls)} numberOfLines={1}>
            {name} Số dư
          </Text>
        ))}
      </Demo>
      <Demo label="Radius scale (follows the radius setting)">
        {RADII.map(([name, cls]) => (
          <View
            key={name}
            className={cn(
              'size-16 items-center justify-center border border-hairline bg-surface-2',
              cls,
            )}
          >
            <Text className="text-caption">{name}</Text>
          </View>
        ))}
      </Demo>
      <Demo label="Style and density: card" className="flex-col items-stretch">
        <View className={cn(style.card, d.card, d.cardGap)}>
          <Text className="text-caption text-fg-secondary">Net this month</Text>
          <Text className="font-sans-medium text-display text-loss-fg tabular-nums">
            {formatMoney({ amount_minor: -1250000, currency: 'VND' }, { locale })}
          </Text>
          <Text className="text-caption text-fg-tertiary tabular-nums">
            {formatMoney({ amount_minor: 411806, currency: 'USD' }, { locale })} · USD
          </Text>
        </View>
      </Demo>
    </>
  );
}
