import * as React from 'react';
import { Platform, ScrollView, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export type FilterChipItem = { value: string; label: string };

type FilterChipsProps = {
  items: FilterChipItem[];
  /** Selected values. In single mode at most one. */
  selected: string[];
  onChange: (selected: string[]) => void;
  /** Several chips can be on at once; otherwise picking one replaces the other. */
  multiple?: boolean;
  /** Names the group for screen readers ("Lọc theo danh mục"). */
  accessibilityLabel: string;
  className?: string;
};

/** Pick next value: toggle in multiple mode; in single mode replace, or clear when pressed again. */
export function nextSelection(selected: string[], value: string, multiple: boolean): string[] {
  const on = selected.includes(value);
  if (multiple) return on ? selected.filter((v) => v !== value) : [...selected, value];
  return on ? [] : [value];
}

/**
 * A row of filter chips. Phones scroll it sideways; web wraps it, since a
 * sideways scroll is awkward with a mouse.
 */
function FilterChips({
  items,
  selected,
  onChange,
  multiple = false,
  accessibilityLabel,
  className,
}: FilterChipsProps) {
  const chips = items.map((item) => (
    <Chip
      key={item.value}
      selected={selected.includes(item.value)}
      onPress={() => onChange(nextSelection(selected, item.value, multiple))}
    >
      <Text numberOfLines={1}>{item.label}</Text>
    </Chip>
  ));
  if (Platform.OS === 'web') {
    return (
      <View
        role="group"
        aria-label={accessibilityLabel}
        className={cn('flex-row flex-wrap gap-2', className)}
      >
        {chips}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={accessibilityLabel}
      role="group"
      className={className}
      contentContainerClassName="gap-2 py-1"
    >
      {chips}
    </ScrollView>
  );
}

export { FilterChips };
export type { FilterChipsProps };
