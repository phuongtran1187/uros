import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { LOCALES } from '@/lib/format/locale';
import { cn } from '@/lib/utils';
import { useAppearance } from '@/theme/appearance';
import { useSetAppearance } from '@/theme/appearance-settings';
import { DENSITIES } from '@/theme/density';
import { ACCENTS, MODES, NEUTRALS, RADII } from '@/theme/presets';
import { STYLES } from '@/theme/style';

import { usePreview } from './preview-context';

/** Pickers for every appearance axis plus preview-only width and language. */
export function PreviewToolbar() {
  const [open, setOpen] = useState(true);
  const appearance = useAppearance();
  const setAppearance = useSetAppearance();
  const preview = usePreview();

  return (
    <View className="gap-2 border-b border-hairline bg-surface-1 px-4 py-3">
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" hitSlop={8}>
        <Text className="font-sans-medium text-overline text-fg-secondary uppercase">
          Appearance {open ? '▾' : '▸'}
        </Text>
      </Pressable>
      {open && (
        <View className="gap-2">
          <Row
            label="mode"
            options={MODES}
            value={appearance.mode}
            onChange={(mode) => setAppearance({ mode })}
          />
          <Row
            label="accent"
            options={ACCENTS}
            value={appearance.accent}
            onChange={(accent) => setAppearance({ accent })}
          />
          <Row
            label="neutral"
            options={NEUTRALS}
            value={appearance.neutral}
            onChange={(neutral) => setAppearance({ neutral })}
          />
          <Row
            label="radius"
            options={Object.keys(RADII) as (keyof typeof RADII)[]}
            value={appearance.radius}
            onChange={(radius) => setAppearance({ radius })}
          />
          <Row
            label="style"
            options={STYLES}
            value={appearance.style}
            onChange={(style) => setAppearance({ style })}
          />
          <Row
            label="density"
            options={DENSITIES}
            value={appearance.density}
            onChange={(density) => setAppearance({ density })}
          />
          <Row
            label="language"
            options={LOCALES}
            value={preview.locale}
            onChange={(locale) => preview.set({ locale })}
          />
          <Row
            label="width"
            options={['phone', 'full'] as const}
            value={preview.width}
            onChange={(width) => preview.set({ width })}
          />
        </View>
      )}
    </View>
  );
}

function Row<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View className="flex-row flex-wrap items-center gap-1.5">
      <Text className="w-16 text-caption text-fg-tertiary">{label}</Text>
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          accessibilityRole="button"
          accessibilityState={{ selected: option === value }}
          hitSlop={6}
          className={cn('rounded-full px-2.5 py-1', option === value ? 'bg-brand' : 'bg-surface-2')}
        >
          <Text className={cn('text-caption', option === value ? 'text-on-brand' : 'text-fg')}>
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
