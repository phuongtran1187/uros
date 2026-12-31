import * as SwitchPrimitives from '@rn-primitives/switch';
import * as React from 'react';
import { Platform } from 'react-native';

import { cn } from '@/lib/utils';

type SwitchProps = React.ComponentProps<typeof SwitchPrimitives.Root>;

function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitives.Root
      className={cn(
        'h-7 w-12 shrink-0 flex-row items-center rounded-full border border-transparent px-0.5',
        props.checked ? 'bg-brand' : 'bg-surface-3',
        Platform.select({
          web: 'cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed motion-reduce:transition-none',
          default: '',
        }),
        props.disabled && 'opacity-50',
        className,
      )}
      // 28pt tall track: 8pt each side = 44pt.
      hitSlop={8}
      {...props}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          'size-6 rounded-full bg-on-brand',
          Platform.select({
            web: 'pointer-events-none block transition-transform motion-reduce:transition-none',
            default: '',
          }),
          props.checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </SwitchPrimitives.Root>
  );
}

export { Switch };
export type { SwitchProps };
