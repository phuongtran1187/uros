import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Pressable } from 'react-native';

import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

const buttonVariants = cva(
  cn(
    'shrink-0 flex-row items-center justify-center gap-2',
    Platform.select({
      web: 'cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
      default: '',
    }),
  ),
  {
    variants: {
      variant: {
        primary: cn(
          'bg-brand active:bg-brand-pressed',
          Platform.select({ web: 'hover:bg-brand-hover', default: '' }),
        ),
        secondary: cn(
          'bg-surface-2 active:bg-surface-3',
          Platform.select({ web: 'hover:bg-surface-3', default: '' }),
        ),
        ghost: cn(
          'active:bg-surface-2',
          Platform.select({ web: 'hover:bg-surface-2', default: '' }),
        ),
        outline: cn(
          'border border-hairline bg-transparent active:bg-surface-2',
          Platform.select({ web: 'hover:bg-surface-2', default: '' }),
        ),
        destructive: cn(
          'bg-loss active:opacity-90',
          Platform.select({ web: 'hover:opacity-90', default: '' }),
        ),
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);

// No group-* variants (no effect on native): the label colour comes from context.
const buttonTextVariants = cva('font-sans-medium text-body', {
  variants: {
    variant: {
      primary: 'text-on-brand',
      secondary: 'text-fg',
      ghost: 'text-fg',
      outline: 'text-fg',
      destructive: 'text-on-brand',
    },
  },
  defaultVariants: { variant: 'primary' },
});

type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

type ButtonProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof buttonVariants> & {
    size?: ButtonSize;
  };

/** Height and padding come from density, the shape from the style setting. */
function Button({ className, variant, size = 'md', disabled, ...props }: ButtonProps) {
  const style = useStyle();
  const { d } = useDensity();
  const sizeClass = size === 'icon' ? cn(d.button.md, 'aspect-square px-0') : d.button[size];
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant })}>
      <Pressable
        role="button"
        // sm is 32pt tall; hitSlop keeps the touch target at 44pt.
        hitSlop={size === 'sm' ? 6 : undefined}
        disabled={disabled}
        aria-disabled={disabled ?? undefined}
        className={cn(
          buttonVariants({ variant }),
          style.button,
          sizeClass,
          disabled && 'opacity-50',
          className,
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps, ButtonSize };
