import { Plus } from 'lucide-react-native';
import * as React from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon-names';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity } from '@/theme/appearance';

type QuickAddProps = Omit<React.ComponentProps<typeof Pressable>, 'children'> & {
  label: string;
  hint?: string;
  /** Defaults to a plus. */
  icon?: IconName;
};

/** A wide "add something" target that opens a native form. */
function QuickAdd({ label, hint, icon, disabled, className, ...props }: QuickAddProps) {
  const { d } = useDensity();
  return (
    <Pressable
      role="button"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      disabled={disabled}
      aria-disabled={disabled ?? undefined}
      className={cn(
        'min-h-11 flex-row items-center rounded-lg border border-dashed border-hairline px-3 active:bg-surface-2',
        d.row,
        d.rowGap,
        Platform.select({
          web: 'cursor-pointer transition-colors outline-none hover:bg-surface-2 focus-visible:ring-3 focus-visible:ring-brand-ring',
          default: '',
        }),
        disabled && 'opacity-50',
        className,
      )}
      {...props}
    >
      <View className="size-8 items-center justify-center rounded-full bg-brand" aria-hidden>
        {icon ? (
          <Icon name={icon} className="size-4 text-on-brand" />
        ) : (
          <Icon as={Plus} className="size-4 text-on-brand" />
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text variant="label">{label}</Text>
        {hint ? (
          <Text variant="caption" tone="secondary">
            {hint}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export { QuickAdd };
export type { QuickAddProps };
