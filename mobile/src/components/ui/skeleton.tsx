import * as React from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { cn } from '@/lib/utils';

const duration = 1000;

/** Placeholder block: size it with className (h-4 w-32, size-10 rounded-full…). */
function Skeleton({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  const sv = useSharedValue(1);

  React.useEffect(() => {
    sv.value = withRepeat(withTiming(0.5, { duration }), -1, true);
  }, [sv]);

  const style = useAnimatedStyle(() => ({ opacity: sv.value }), [sv]);
  return (
    <Animated.View
      style={style}
      aria-hidden
      className={cn('rounded-md bg-surface-2', className)}
      {...props}
    />
  );
}

export { Skeleton };
