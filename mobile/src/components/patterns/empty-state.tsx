import * as React from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon-names';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type EmptyStateProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  title: string;
  body?: string;
  icon?: IconName;
  /** A button under the text; shown only with onAction. */
  actionLabel?: string;
  onAction?: () => void;
};

/** What a list or region shows when it has nothing yet, with an optional next step. */
function EmptyState({
  title,
  body,
  icon,
  actionLabel,
  onAction,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <View className={cn('items-center gap-3 px-6 py-8', className)} {...props}>
      {icon ? (
        <View className="size-12 items-center justify-center rounded-full bg-surface-2" aria-hidden>
          <Icon name={icon} className="size-6 text-fg-secondary" />
        </View>
      ) : null}
      <View className="items-center gap-1">
        <Text variant="label" className="text-center">
          {title}
        </Text>
        {body ? (
          <Text tone="secondary" className="max-w-sm text-center">
            {body}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onPress={onAction}>
          <Text>{actionLabel}</Text>
        </Button>
      ) : null}
    </View>
  );
}

export { EmptyState };
export type { EmptyStateProps };
