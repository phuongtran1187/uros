import { cva, type VariantProps } from 'class-variance-authority';
import { Platform, Pressable } from 'react-native';

import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity } from '@/theme/density';

const buttonVariants = cva(
  cn(
    'group shrink-0 flex-row items-center justify-center gap-2 rounded-pill active:scale-[0.98]',
    Platform.select({
      web: 'whitespace-nowrap outline-none transition-all duration-base ease-out focus:shadow-ring disabled:pointer-events-none',
    })
  ),
  {
    variants: {
      variant: {
        primary: cn(
          'bg-brand active:bg-brand-pressed',
          Platform.select({ web: 'hover:bg-brand-hover' })
        ),
        secondary: cn(
          'bg-surface-2',
          Platform.select({ web: 'hover:bg-surface-3' })
        ),
        ghost: cn(
          'border border-hairline',
          Platform.select({ web: 'hover:bg-surface-1' })
        ),
        gain: 'bg-gain active:bg-gain/90',
        loss: 'bg-loss active:bg-loss/90',
      },
      disabled: { true: 'opacity-60', false: '' },
    },
    compoundVariants: [
      { variant: 'primary', disabled: true, class: 'bg-brand-disabled opacity-100' },
    ],
    defaultVariants: { variant: 'primary' },
  }
);

const buttonTextVariants = cva('font-sans text-body', {
  variants: {
    variant: {
      primary: 'text-on-brand',
      secondary: 'text-fg',
      ghost: 'text-fg',
      gain: 'text-on-brand',
      loss: 'text-on-brand',
    },
  },
  defaultVariants: { variant: 'primary' },
});

type ButtonProps = React.ComponentProps<typeof Pressable> &
  React.RefAttributes<typeof Pressable> &
  Omit<VariantProps<typeof buttonVariants>, 'disabled'> & {
    size?: 'sm' | 'md' | 'lg';
  };

function Button({ className, variant, size = 'md', ...props }: ButtonProps) {
  const { d } = useDensity();
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant })}>
      <Pressable
        className={cn(
          buttonVariants({ variant, disabled: !!props.disabled }),
          d.button[size],
          className
        )}
        role="button"
        hitSlop={size === 'lg' ? 0 : 8}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
