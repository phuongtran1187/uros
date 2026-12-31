import * as React from 'react';
import { Platform, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type KbdProps = React.ComponentProps<typeof View> & {
  /** The key label: '⌘', 'K', 'Esc'. */
  children: string;
};

/** A keyboard key hint. Meant for web; renders as a small tag on native. */
function Kbd({ className, children, ...props }: KbdProps) {
  return (
    <View
      className={cn(
        'h-5 min-w-5 items-center justify-center self-start rounded-sm border border-hairline bg-surface-2 px-1',
        Platform.select({ web: 'select-none', default: '' }),
        className,
      )}
      {...props}
    >
      <Text variant="overline" tone="secondary" className="normal-case">
        {children}
      </Text>
    </View>
  );
}

export { Kbd };
export type { KbdProps };
