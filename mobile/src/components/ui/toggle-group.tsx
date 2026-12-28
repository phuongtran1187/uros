import * as ToggleGroupPrimitive from '@rn-primitives/toggle-group';
import * as React from 'react';
import { Platform } from 'react-native';

import { TextClassContext } from '@/components/ui/text';
import type { ToggleSize } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

const labelClass = (selected: boolean) =>
  cn('font-sans-medium text-body', selected ? 'text-fg' : 'text-fg-secondary');

const ToggleGroupContext = React.createContext<{ size: ToggleSize } | null>(null);

type ToggleGroupProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  size?: ToggleSize;
};

/** Segmented control: `type="single"` for one choice, `"multiple"` for a set. */
function ToggleGroup({ className, size = 'md', children, ...props }: ToggleGroupProps) {
  const style = useStyle();
  return (
    <ToggleGroupPrimitive.Root
      className={cn(
        style.control,
        'flex-row items-center gap-0.5 p-0.5',
        Platform.select({ web: 'w-fit max-w-full', default: 'max-w-full' }),
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ size }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const context = React.useContext(ToggleGroupContext);
  if (context === null) {
    throw new Error('ToggleGroupItem must be rendered inside ToggleGroup');
  }
  const { d } = useDensity();
  const { value } = ToggleGroupPrimitive.useRootContext();
  const selected = ToggleGroupPrimitive.utils.getIsSelected(value, props.value);
  return (
    <TextClassContext.Provider value={cn(labelClass(selected), 'text-center')}>
      <ToggleGroupPrimitive.Item
        className={cn(
          'min-w-0 shrink flex-row items-center justify-center gap-2 rounded-sm',
          d.segment[context.size],
          selected ? 'bg-surface-3' : 'bg-transparent',
          Platform.select({
            web: 'flex-1 cursor-pointer transition-colors outline-none focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
            default: 'flex-1',
          }),
          props.disabled && 'opacity-50',
          className,
        )}
        // Segments are shorter than 44pt; hitSlop restores the touch target.
        hitSlop={6}
        {...props}
      >
        {children}
      </ToggleGroupPrimitive.Item>
    </TextClassContext.Provider>
  );
}

export { ToggleGroup, ToggleGroupItem };
export type { ToggleGroupProps };
