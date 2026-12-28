import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Text as RNText, type Role } from 'react-native';

import { cn } from '@/lib/utils';

// React Native has no font inheritance: every variant names its family.
const textVariants = cva(Platform.select({ web: 'select-text', default: '' }), {
  variants: {
    variant: {
      'display-l': 'font-sans-medium text-display-l',
      display: 'font-sans-medium text-display',
      title: 'font-sans-medium text-title',
      'body-l': 'font-sans text-body-l',
      body: 'font-sans text-body',
      label: 'font-sans-medium text-body',
      caption: 'font-sans text-caption',
      overline: 'font-sans-medium text-overline uppercase',
    },
    tone: {
      default: 'text-fg',
      secondary: 'text-fg-secondary',
      tertiary: 'text-fg-tertiary',
      disabled: 'text-fg-disabled',
      brand: 'text-brand-fg',
      gain: 'text-gain-fg',
      loss: 'text-loss-fg',
      warning: 'text-warning',
      info: 'text-info',
      inverse: 'text-fg-inverse',
    },
    tabular: { true: 'tabular-nums', false: '' },
  },
  defaultVariants: { variant: 'body', tone: 'default' },
});

type TextVariantProps = VariantProps<typeof textVariants>;
type TextVariant = NonNullable<TextVariantProps['variant']>;
export type TextTone = NonNullable<TextVariantProps['tone']>;

const HEADING_LEVEL: Partial<Record<TextVariant, number>> = {
  'display-l': 1,
  display: 2,
  title: 3,
};

/** Lets a parent (Button, Badge…) style the Text inside it. */
const TextClassContext = React.createContext<string | undefined>(undefined);

type TextProps = React.ComponentProps<typeof RNText> &
  TextVariantProps & {
    asChild?: boolean;
  };

function Text({ className, asChild = false, variant, tone, tabular, ...props }: TextProps) {
  const parentClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot : RNText;
  const level = HEADING_LEVEL[variant ?? 'body'];
  return (
    <Component
      className={cn(textVariants({ variant, tone, tabular }), parentClass, className)}
      role={level ? ('heading' as Role) : undefined}
      aria-level={level}
      {...props}
    />
  );
}

export { Text, TextClassContext, textVariants };
export type { TextProps };
