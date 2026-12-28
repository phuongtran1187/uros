import * as ProgressPrimitive from '@rn-primitives/progress';
import { cva } from 'class-variance-authority';
import * as React from 'react';
import { View } from 'react-native';

import { cn } from '@/lib/utils';

const progressFillVariants = cva('h-full rounded-full', {
  variants: {
    tone: {
      brand: 'bg-brand',
      neutral: 'bg-fg-secondary',
      gain: 'bg-gain',
      loss: 'bg-loss',
      warning: 'bg-warning',
      info: 'bg-info',
    },
  },
  defaultVariants: { tone: 'brand' },
});

type ProgressTone = NonNullable<Parameters<typeof progressFillVariants>[0]>['tone'];

/** value / max as 0-100, clamped. A max of 0 or less reads as empty. */
function percentOf(value: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, (value / max) * 100));
}

type ProgressBarProps = Omit<
  React.ComponentProps<typeof ProgressPrimitive.Root>,
  'value' | 'max' | 'getValueLabel'
> & {
  value: number;
  max?: number;
  tone?: ProgressTone;
  /** Describes what is progressing, for screen readers. */
  label?: string;
  fillClassName?: string;
};

function ProgressBar({
  className,
  value,
  max = 100,
  tone,
  label,
  fillClassName,
  ...props
}: ProgressBarProps) {
  const pct = percentOf(value, max);
  return (
    <ProgressPrimitive.Root
      value={pct}
      aria-label={label}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-surface-2', className)}
      {...props}
    >
      <View
        className={cn(progressFillVariants({ tone }), fillClassName)}
        style={{ width: `${pct}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { percentOf, ProgressBar, progressFillVariants };
export type { ProgressBarProps, ProgressTone };
