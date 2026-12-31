// Interaction notes
// State: the parent owns the committed `value`. While a finger is down the thumb
//   follows it through `progress` (0..1, a Reanimated shared value); nothing is
//   announced or reported until release.
// Commit: release commits the snapped value (onValueChange, then onValueChangeEnd).
//   An interrupted gesture animates back to the committed value.
// Layout: the container pads by half a thumb so the thumb never overhangs the row.
// Motion: tracking is direct; the snap on release animates, instantly when the
//   system asks for reduced motion.
// Alternatives: arrows/Home/End/PageUp/PageDown on web; increment/decrement
//   accessibility actions on iOS.
import * as React from 'react';
import { Platform, View, type LayoutChangeEvent, type ViewProps } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { cn } from '@/lib/utils';

import { fractionToValue, stepValue, valueToFraction } from './slider-math';

const THUMB = 24;
const TRACK_INSET = THUMB / 2;

type SliderProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  /** Committed value. */
  value: number;
  min?: number;
  max?: number;
  step?: number;
  /** Called with the snapped value when a drag is released or a key/action steps it. */
  onValueChange?: (value: number) => void;
  /** Called after each release, even when the value did not change. */
  onValueChangeEnd?: (value: number) => void;
  disabled?: boolean;
  accessibilityLabel: string;
};

function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  onValueChangeEnd,
  disabled,
  className,
  accessibilityLabel,
  ...props
}: SliderProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(valueToFraction(value, min, max));
  const [width, setWidth] = React.useState(0);
  const [focused, setFocused] = React.useState(false);
  const dragging = React.useRef(false);
  const trackLength = Math.max(1, width - THUMB);

  const settle = React.useCallback(
    (fraction: number) => {
      progress.set(reduceMotion ? fraction : withTiming(fraction, { duration: 120 }));
    },
    [progress, reduceMotion],
  );

  // Gesture callbacks read the latest committed value, not the one from their first render.
  const valueRef = React.useRef(value);
  React.useEffect(() => {
    valueRef.current = value;
  }, [value]);

  // Follow the committed value unless a finger is down.
  React.useEffect(() => {
    if (!dragging.current) settle(valueToFraction(value, min, max));
  }, [value, min, max, settle]);

  const fractionAt = (x: number) => (x - TRACK_INSET) / trackLength;

  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    minDistance: 0,
    onBegin: (e) => {
      dragging.current = true;
      progress.set(Math.min(1, Math.max(0, fractionAt(e.x))));
    },
    onUpdate: (e) => {
      progress.set(Math.min(1, Math.max(0, fractionAt(e.x))));
    },
    onFinalize: (e) => {
      dragging.current = false;
      if (e.canceled) {
        settle(valueToFraction(valueRef.current, min, max));
        return;
      }
      const next = fractionToValue(fractionAt(e.x), min, max, step);
      settle(valueToFraction(next, min, max));
      if (next !== valueRef.current) onValueChange?.(next);
      onValueChangeEnd?.(next);
    },
  });

  const commit = (next: number) => {
    if (next !== value) onValueChange?.(next);
    onValueChangeEnd?.(next);
  };

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * trackLength }],
  }));
  const fillStyle = useAnimatedStyle(() => ({ width: progress.get() * trackLength + TRACK_INSET }));

  const webKeys =
    Platform.OS === 'web'
      ? {
          tabIndex: disabled ? (-1 as const) : (0 as const),
          onKeyDown: (event: Parameters<NonNullable<ViewProps['onKeyDown']>>[0]) => {
            // react-native-web delivers a DOM KeyboardEvent; RN's type omits `key`.
            const e = event as unknown as { key: string; preventDefault: () => void };
            const action = (
              {
                ArrowRight: 'increment',
                ArrowUp: 'increment',
                ArrowLeft: 'decrement',
                ArrowDown: 'decrement',
                Home: 'home',
                End: 'end',
                PageUp: 'pageUp',
                PageDown: 'pageDown',
              } as const
            )[e.key as 'ArrowRight'];
            if (!action || disabled) return;
            e.preventDefault();
            commit(stepValue(value, action, min, max, step));
          },
        }
      : {};

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ min, max, now: value }}
        accessibilityState={{ disabled: !!disabled }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          if (disabled) return;
          const name = e.nativeEvent.actionName;
          if (name === 'increment' || name === 'decrement') {
            commit(stepValue(value, name, min, max, step));
          }
        }}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-disabled={disabled || undefined}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={cn(
          'h-11 w-full justify-center',
          Platform.select({ web: 'cursor-pointer outline-none', default: '' }),
          disabled && 'opacity-50',
          className,
        )}
        {...webKeys}
        {...props}
      >
        <View className="h-1.5 rounded-full bg-surface-3">
          <Animated.View className="h-1.5 rounded-full bg-brand" style={fillStyle} />
        </View>
        <Animated.View
          className={cn(
            'absolute top-2.5 left-0 size-6 rounded-full border-2 border-brand bg-on-brand',
            focused && Platform.select({ web: 'ring-3 ring-brand-ring', default: '' }),
          )}
          style={thumbStyle}
        />
      </View>
    </GestureDetector>
  );
}

export { Slider };
export type { SliderProps };
