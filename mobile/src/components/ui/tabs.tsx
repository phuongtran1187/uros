import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';
import * as TabsPrimitive from '@rn-primitives/tabs';
import { Platform } from 'react-native';

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root className={cn('flex flex-col gap-3', className)} {...props} />;
}

/** Segmented header: the active trigger is a raised pill (soft) or outlined (outline style). */
function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const style = useStyle();
  return (
    <TabsPrimitive.List
      className={cn(
        'flex-row items-center justify-center p-1',
        style.control,
        Platform.select({ web: 'inline-flex w-fit', default: 'self-start' }),
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { value } = TabsPrimitive.useRootContext();
  const { d } = useDensity();
  const active = props.value === value;
  return (
    <TextClassContext.Provider
      value={cn('font-sans-medium text-body', active ? 'text-fg' : 'text-fg-secondary')}
    >
      <TabsPrimitive.Trigger
        // Trigger height follows density; hitSlop keeps the touch target at 44pt.
        hitSlop={6}
        className={cn(
          'flex-row items-center justify-center gap-1.5 rounded-sm border border-transparent px-3',
          d.button.md.split(' ')[0],
          Platform.select({
            web: 'inline-flex cursor-pointer whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:pointer-events-none',
          }),
          props.disabled && 'opacity-50',
          active && 'border-hairline bg-surface-1',
          className,
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn(Platform.select({ web: 'flex-1 outline-none' }), className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
