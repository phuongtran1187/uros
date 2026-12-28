import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, View } from 'react-native';

import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'shrink-0 flex-row items-center justify-center gap-1 self-start overflow-hidden rounded-full border border-transparent px-2 py-0.5',
  {
    variants: {
      tone: {
        neutral: '',
        brand: '',
        gain: '',
        loss: '',
        warning: '',
        info: '',
      },
      variant: { solid: '', soft: '', outline: 'bg-transparent' },
    },
    compoundVariants: [
      { variant: 'solid', tone: 'neutral', class: 'bg-fg' },
      { variant: 'solid', tone: 'brand', class: 'bg-brand' },
      { variant: 'solid', tone: 'gain', class: 'bg-gain' },
      { variant: 'solid', tone: 'loss', class: 'bg-loss' },
      { variant: 'solid', tone: 'warning', class: 'bg-warning' },
      { variant: 'solid', tone: 'info', class: 'bg-info' },
      { variant: 'soft', tone: 'neutral', class: 'bg-surface-2' },
      { variant: 'soft', tone: 'brand', class: 'bg-brand-weak' },
      { variant: 'soft', tone: 'gain', class: 'bg-gain/15' },
      { variant: 'soft', tone: 'loss', class: 'bg-loss/15' },
      { variant: 'soft', tone: 'warning', class: 'bg-warning/15' },
      { variant: 'soft', tone: 'info', class: 'bg-info/15' },
      { variant: 'outline', tone: 'neutral', class: 'border-hairline' },
      { variant: 'outline', tone: 'brand', class: 'border-brand' },
      { variant: 'outline', tone: 'gain', class: 'border-gain' },
      { variant: 'outline', tone: 'loss', class: 'border-loss' },
      { variant: 'outline', tone: 'warning', class: 'border-warning' },
      { variant: 'outline', tone: 'info', class: 'border-info' },
    ],
    defaultVariants: { tone: 'neutral', variant: 'soft' },
  },
);

// No group-* variants: the label colour comes from context.
const badgeTextVariants = cva('font-sans-medium text-caption', {
  variants: {
    tone: {
      neutral: '',
      brand: '',
      gain: '',
      loss: '',
      warning: '',
      info: '',
    },
    variant: { solid: '', soft: '', outline: '' },
  },
  compoundVariants: [
    { variant: 'solid', tone: 'brand', class: 'text-on-brand' },
    // Meaning fills are bright 500s in dark mode and deep 700s in light mode;
    // fg-inverse (near-black / white) keeps the label readable on both.
    {
      variant: 'solid',
      tone: ['neutral', 'gain', 'loss', 'warning', 'info'],
      class: 'text-fg-inverse',
    },
    { variant: ['soft', 'outline'], tone: 'neutral', class: 'text-fg-secondary' },
    { variant: ['soft', 'outline'], tone: 'brand', class: 'text-brand-fg' },
    { variant: ['soft', 'outline'], tone: 'gain', class: 'text-gain-fg' },
    { variant: ['soft', 'outline'], tone: 'loss', class: 'text-loss-fg' },
    { variant: ['soft', 'outline'], tone: 'warning', class: 'text-warning' },
    { variant: ['soft', 'outline'], tone: 'info', class: 'text-info' },
  ],
  defaultVariants: { tone: 'neutral', variant: 'soft' },
});

type BadgeProps = React.ComponentProps<typeof View> &
  React.RefAttributes<View> & {
    asChild?: boolean;
  } & VariantProps<typeof badgeVariants>;

function Badge({ className, tone, variant, asChild, ...props }: BadgeProps) {
  const Component = asChild ? Slot : View;
  return (
    <TextClassContext.Provider value={badgeTextVariants({ tone, variant })}>
      <Component
        className={cn(
          badgeVariants({ tone, variant }),
          Platform.select({ web: 'w-fit whitespace-nowrap', default: '' }),
          className,
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Badge, badgeTextVariants, badgeVariants };
export type { BadgeProps };
