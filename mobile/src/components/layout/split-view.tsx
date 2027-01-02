import * as React from 'react';
import { View } from 'react-native';

import { useBreakpoint } from '@/hooks/use-breakpoint';
import { cn } from '@/lib/utils';

type SplitViewProps = {
  list: React.ReactNode;
  /** The selected item, or null when nothing is selected. */
  detail: React.ReactNode | null;
  /** Fills the detail pane on wide screens when nothing is selected. */
  emptyDetail?: React.ReactNode;
  listWidth?: 'sm' | 'md';
  className?: string;
};

const LIST_WIDTH = { sm: 'w-[320px]', md: 'w-[400px]' } as const;

/**
 * List and detail side by side on tablets and desktops. Phones show one pane:
 * the detail when there is one, otherwise the list; most phone flows push a
 * detail route instead and pass detail={null}. Each pane scrolls itself.
 */
function SplitView({ list, detail, emptyDetail, listWidth = 'md', className }: SplitViewProps) {
  const bp = useBreakpoint();
  if (bp === 'phone') return <View className={cn('flex-1', className)}>{detail ?? list}</View>;
  return (
    <View className={cn('flex-1 flex-row', className)}>
      <View className={cn('shrink-0 border-r border-hairline', LIST_WIDTH[listWidth])}>{list}</View>
      <View className="min-w-0 flex-1">{detail ?? emptyDetail}</View>
    </View>
  );
}

export { SplitView };
