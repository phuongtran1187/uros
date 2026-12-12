import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Text as RNText, type Role } from 'react-native';

import { cn } from '@/lib/utils';

const textVariants = cva('', {
  variants: {
    variant: {
      'display-l': 'font-sans-medium text-display-l text-fg',
      display: 'font-sans-medium text-display text-fg',
      title: 'font-sans-medium text-title text-fg',
      'body-l': 'font-sans text-body-l text-fg',
      body: 'font-sans text-body text-fg',
      caption: 'font-sans text-caption text-fg-secondary',
      overline: 'font-sans-medium text-overline uppercase text-fg-tertiary',
    },
    tone: {
      default: 'text-fg',
      secondary: 'text-fg-secondary',
      tertiary: 'text-fg-tertiary',
      brand: 'text-brand',
      gain: 'text-gain',
      loss: 'text-loss',
      inverse: 'text-on-brand',
    },
    tabular: { true: 'tabular-nums', false: '' },
  },
  defaultVariants: { variant: 'body' },
});

type TextVariantProps = VariantProps<typeof textVariants>;
type TextVariant = NonNullable<TextVariantProps['variant']>;

const ROLE: Partial<Record<TextVariant, Role>> = {
  'display-l': 'heading',
  display: 'heading',
  title: 'heading',
};

const ARIA_LEVEL: Partial<Record<TextVariant, string>> = {
  'display-l': '1',
  display: '2',
  title: '3',
};

const TextClassContext = React.createContext<string | undefined>(undefined);

function Text({
  className,
  asChild = false,
  variant = 'body',
  tone,
  tabular,
  ...props
}: React.ComponentProps<typeof RNText> &
  React.RefAttributes<typeof RNText> &
  TextVariantProps & { asChild?: boolean }) {
  const textClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot : RNText;
  return (
    <Component
      className={cn(
        textVariants({ variant, tone, tabular }),
        Platform.select({ web: 'select-text' }),
        textClass,
        className
      )}
      role={variant ? ROLE[variant] : undefined}
      aria-level={variant ? ARIA_LEVEL[variant] : undefined}
      {...props}
    />
  );
}

export { Text, TextClassContext, textVariants };
export type { TextVariant };
