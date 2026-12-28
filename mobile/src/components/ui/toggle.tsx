import * as TogglePrimitive from '@rn-primitives/toggle';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

const toggleVariants = cva(
  cn(
    'flex-row items-center justify-center gap-2',
    Platform.select({
      web: 'cursor-pointer whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
      default: '',
    }),
  ),
  {
    variants: {
      variant: {
        default: cn(
          'bg-transparent active:bg-surface-2',
          Platform.select({ web: 'hover:bg-surface-2', default: '' }),
        ),
        outline: cn(
          'border border-hairline bg-transparent active:bg-surface-2',
          Platform.select({ web: 'hover:bg-surface-2', default: '' }),
        ),
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type ToggleSize = 'sm' | 'md' | 'lg';

const pressedClass = 'bg-brand-weak';
const labelClass = (pressed: boolean) =>
  cn('font-sans-medium text-body', pressed ? 'text-brand-fg' : 'text-fg-secondary');

type ToggleProps = React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants> & { size?: ToggleSize };

/** Two-state button (bold, italic…). Heights follow density. */
function Toggle({ className, variant, size = 'md', ...props }: ToggleProps) {
  const style = useStyle();
  const { d } = useDensity();
  return (
    <TextClassContext.Provider value={labelClass(!!props.pressed)}>
      <TogglePrimitive.Root
        className={cn(
          toggleVariants({ variant }),
          style.button,
          d.button[size],
          'min-w-8',
          props.pressed && pressedClass,
          props.disabled && 'opacity-50',
          className,
        )}
        hitSlop={size === 'sm' ? 6 : undefined}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

function ToggleIcon({ className, ...props }: React.ComponentProps<typeof Icon>) {
  const textClass = React.useContext(TextClassContext);
  return <Icon className={cn('size-4 shrink-0', textClass, className)} {...props} />;
}

export { Toggle, ToggleIcon, labelClass as toggleLabelClass, toggleVariants };
export type { ToggleProps, ToggleSize };
