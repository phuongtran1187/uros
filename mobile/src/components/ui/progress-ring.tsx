import * as React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { percentOf, type ProgressTone } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

// Complete literal names so Uniwind can resolve them.
const TONE_VARIABLE = {
  brand: '--color-brand',
  neutral: '--color-fg-secondary',
  gain: '--color-gain',
  loss: '--color-loss',
  warning: '--color-warning',
  info: '--color-info',
} as const;

type ProgressRingProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  value: number;
  max?: number;
  /** Outer diameter in points. */
  size?: number;
  /** Ring thickness in points. */
  stroke?: number;
  tone?: ProgressTone;
  /** Describes what is progressing, for screen readers. */
  label?: string;
  /** Centred content, usually a short Text. */
  children?: React.ReactNode;
};

function ProgressRing({
  className,
  value,
  max = 100,
  size = 56,
  stroke = 6,
  tone = 'brand',
  label,
  children,
  ...props
}: ProgressRingProps) {
  const [fill, track] = useCSSVariable([TONE_VARIABLE[tone ?? 'brand'], '--color-surface-2']);
  const pct = percentOf(value, max);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const c = size / 2;
  return (
    <View
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn('items-center justify-center', className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={c} cy={c} r={r} stroke={String(track)} strokeWidth={stroke} fill="none" />
        <Circle
          cx={c}
          cy={c}
          r={r}
          stroke={String(fill)}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - pct / 100)}
          // Start at 12 o'clock.
          transform={`rotate(-90 ${c} ${c})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export { ProgressRing };
export type { ProgressRingProps };
