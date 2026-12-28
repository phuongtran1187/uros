import { cva } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Platform, Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

const chipVariants = cva(
  cn(
    'shrink-0 flex-row items-center justify-center gap-1.5 self-start',
    Platform.select({
      web: 'cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
      default: '',
    }),
  ),
  {
    variants: {
      selected: {
        // Selected overrides the style's fill and border with the brand tint.
        true: 'border border-brand bg-brand-weak',
        false: cn(
          'active:bg-surface-3',
          Platform.select({ web: 'hover:bg-surface-3', default: '' }),
        ),
      },
    },
    defaultVariants: { selected: false },
  },
);

const chipTextVariants = cva('font-sans-medium text-body', {
  variants: { selected: { true: 'text-brand-fg', false: 'text-fg-secondary' } },
  defaultVariants: { selected: false },
});

type ChipProps = Omit<React.ComponentProps<typeof Pressable>, 'children'> & {
  selected?: boolean;
  /** Lucide component shown before the label. */
  icon?: LucideIcon;
  children?: React.ReactNode;
};

/** A selectable pill: filter, tag or option. Shape follows the style, height the density. */
function Chip({ className, selected = false, icon, disabled, children, ...props }: ChipProps) {
  const style = useStyle();
  const { d } = useDensity();
  return (
    <TextClassContext.Provider value={chipTextVariants({ selected })}>
      <Pressable
        role="button"
        // A toggle button: aria-pressed on web, selected state for VoiceOver.
        aria-pressed={selected}
        accessibilityState={{ selected, disabled: !!disabled }}
        aria-disabled={disabled ?? undefined}
        disabled={disabled}
        // 28-32pt tall; hitSlop brings the touch target to 44pt.
        hitSlop={8}
        className={cn(
          style.chip,
          d.chip,
          chipVariants({ selected }),
          disabled && 'opacity-50',
          className,
        )}
        {...props}
      >
        {icon ? <Icon as={icon} className="size-4" /> : null}
        {children}
      </Pressable>
    </TextClassContext.Provider>
  );
}

export { Chip, chipTextVariants, chipVariants };
export type { ChipProps };
