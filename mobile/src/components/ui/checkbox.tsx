import * as CheckboxPrimitive from '@rn-primitives/checkbox';
import { Check } from 'lucide-react-native';
import * as React from 'react';
import { Platform } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  /** Error state: red border and aria-invalid. */
  invalid?: boolean;
};

function Checkbox({ className, invalid, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'size-5 shrink-0 items-center justify-center overflow-hidden rounded-sm border',
        props.checked ? 'border-brand bg-brand' : 'border-fg-tertiary bg-transparent',
        invalid && 'border-loss',
        Platform.select({
          web: 'cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
          default: '',
        }),
        props.disabled && 'opacity-50',
        className,
      )}
      // 20pt box + 12pt each side = 44pt touch target.
      hitSlop={12}
      aria-invalid={invalid || undefined}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="items-center justify-center">
        <Icon
          as={Check}
          size={14}
          strokeWidth={Platform.OS === 'web' ? 2.5 : 3.5}
          className="text-on-brand"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
export type { CheckboxProps };
