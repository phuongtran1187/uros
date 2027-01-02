import * as React from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type LoadMoreProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  onPress: () => void;
  loading?: boolean;
  hasMore: boolean;
  label: string;
  /** Shown when there is nothing more; nothing is shown without it. */
  doneLabel?: string;
};

/**
 * The end of a paged list: a button to load the next page, a spinner while it
 * loads (repeat taps are ignored), or a quiet "that's all".
 */
function LoadMore({
  onPress,
  loading = false,
  hasMore,
  label,
  doneLabel,
  className,
  ...props
}: LoadMoreProps) {
  if (!hasMore && !doneLabel) return null;
  return (
    <View className={cn('min-h-11 items-center justify-center py-2', className)} {...props}>
      {!hasMore ? (
        <Text variant="caption" tone="tertiary">
          {doneLabel}
        </Text>
      ) : loading ? (
        <Spinner accessibilityLabel={label} />
      ) : (
        <Button variant="ghost" size="sm" onPress={onPress}>
          <Text>{label}</Text>
        </Button>
      )}
    </View>
  );
}

export { LoadMore };
export type { LoadMoreProps };
