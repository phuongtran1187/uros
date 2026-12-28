import * as LabelPrimitive from '@rn-primitives/label';
import * as React from 'react';
import { Platform } from 'react-native';

import { cn } from '@/lib/utils';

type LabelProps = React.ComponentProps<typeof LabelPrimitive.Text>;

function Label({
  className,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: LabelProps) {
  return (
    <LabelPrimitive.Root
      className={cn(
        'flex-row items-center gap-2 select-none',
        Platform.select({ web: 'cursor-default', default: '' }),
        disabled && 'opacity-50',
      )}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled}
    >
      <LabelPrimitive.Text
        className={cn('shrink font-sans-medium text-body text-fg', className)}
        {...props}
      />
    </LabelPrimitive.Root>
  );
}

export { Label };
export type { LabelProps };
