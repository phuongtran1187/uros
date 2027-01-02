import * as React from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { SafeAreaView } from '@/components/ui/safe-area-view';
import { Text } from '@/components/ui/text';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { cn } from '@/lib/utils';
import { useDensity } from '@/theme/appearance';

export type ScreenShellProps = {
  /** Large title at the top of the content. */
  title?: string;
  /** Next to the title: an IconButton, an ActionMenu. */
  headerTrailing?: React.ReactNode;
  /** Replaces the title row entirely. */
  header?: React.ReactNode;
  /** Under the header, above the content: an offline or stale-data banner. */
  banner?: React.ReactNode;
  /** Pull to refresh; shown only with onRefresh. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** false when the content scrolls itself (a FlashList, a SplitView). */
  scroll?: boolean;
  /** Floats above the content, e.g. a ToastStack. */
  overlay?: React.ReactNode;
  /** Pads for the status bar / notch. Off when a navigator header already does. */
  safeArea?: boolean;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
};

/** Readable line length on wide screens; phones use the full width. */
const MAX_WIDTH = { phone: '', tablet: 'max-w-[760px]', desktop: 'max-w-[1040px]' } as const;

/**
 * The frame of a main screen: title row, banner slot, scrolling content with
 * pull to refresh, and an overlay slot. Content is centred and capped in
 * width on tablets and desktops.
 */
function ScreenShell({
  title,
  headerTrailing,
  header,
  banner,
  refreshing = false,
  onRefresh,
  scroll = true,
  overlay,
  safeArea = true,
  className,
  contentClassName,
  children,
}: ScreenShellProps) {
  const bp = useBreakpoint();
  const { d } = useDensity();
  const column = cn('w-full self-center', MAX_WIDTH[bp], d.screen, bp !== 'phone' && 'px-8');
  const head =
    header ??
    (title || headerTrailing ? (
      <View className="flex-row items-center justify-between gap-3 pt-4 pb-2">
        {title ? (
          <Text variant="display" numberOfLines={2} className="min-w-0 flex-1">
            {title}
          </Text>
        ) : (
          <View />
        )}
        {headerTrailing ? <View className="shrink-0 flex-row gap-1">{headerTrailing}</View> : null}
      </View>
    ) : null);

  const body = (
    <View className={cn(column, d.sectionGap, 'pb-10', contentClassName)}>
      {head}
      {banner}
      {children}
    </View>
  );

  const Root = safeArea ? SafeAreaView : View;
  return (
    <Root edges={safeArea ? ['top'] : undefined} className={cn('flex-1 bg-bg', className)}>
      {scroll ? (
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow"
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColorClassName="accent-fg-secondary"
                colorsClassName="accent-brand"
              />
            ) : undefined
          }
        >
          {body}
        </ScrollView>
      ) : (
        <View className="flex-1">{body}</View>
      )}
      {overlay}
    </Root>
  );
}

export { ScreenShell };
