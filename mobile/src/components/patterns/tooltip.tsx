import * as TooltipPrimitive from '@rn-primitives/tooltip';
import * as React from 'react';
import { Platform } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type TooltipProps = {
  /** Short text shown on hover or keyboard focus. */
  content: string;
  side?: 'top' | 'bottom';
  /** The element that shows the tooltip: one focusable element. */
  children: React.ReactElement;
};

/**
 * A hover and focus label for wide screens. Touch has no hover, so on iOS and
 * Android it renders only its trigger; put anything essential in the
 * trigger's accessibility label, never only in a tooltip.
 */
function Tooltip({ content, side = 'top', children }: TooltipProps) {
  if (Platform.OS !== 'web') return children;
  return (
    <TooltipPrimitive.Root delayDuration={300}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className={cn(
            'z-50 max-w-xs rounded-md bg-fg px-2.5 py-1.5',
            'animate-in fade-in-0 zoom-in-95',
          )}
        >
          <Text variant="caption" tone="inverse">
            {content}
          </Text>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export { Tooltip };
export type { TooltipProps };
