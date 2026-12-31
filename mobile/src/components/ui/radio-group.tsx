import * as RadioGroupPrimitive from '@rn-primitives/radio-group';
import * as React from 'react';
import { Platform } from 'react-native';

import { cn } from '@/lib/utils';

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn('gap-3', className)} {...props} />;
}

type RadioGroupItemProps = React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  /** Error state: red border and aria-invalid. */
  invalid?: boolean;
};

function RadioGroupItem({ className, invalid, ...props }: RadioGroupItemProps) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        'aspect-square size-5 shrink-0 items-center justify-center rounded-full border border-fg-tertiary',
        invalid && 'border-loss',
        Platform.select({
          web: 'cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
          default: '',
        }),
        props.disabled && 'opacity-50',
        className,
      )}
      // 20pt circle + 12pt each side = 44pt touch target.
      hitSlop={12}
      aria-invalid={invalid || undefined}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-brand" />
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
export type { RadioGroupItemProps };
