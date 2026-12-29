import { X } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity } from '@/theme/appearance';

type SheetScreenProps = {
  title: string;
  /** Shows a close button; the navigator decides how the sheet goes away. */
  onClose?: () => void;
  closeLabel: string;
  /** Pinned under the content: the form's Save / Cancel buttons. */
  footer?: React.ReactNode;
  /** Pads for the home indicator under the footer. */
  safeArea?: boolean;
  className?: string;
  children: React.ReactNode;
};

/**
 * A screen shown as a sheet or modal (a form, a detail): title bar with a
 * close button, scrolling content, and a footer that stays above the keyboard
 * area. Width is capped so it reads well in a desktop modal.
 */
function SheetScreen({
  title,
  onClose,
  closeLabel,
  footer,
  safeArea = true,
  className,
  children,
}: SheetScreenProps) {
  const { d } = useDensity();
  const Root = safeArea ? SafeAreaView : View;
  return (
    <Root edges={safeArea ? ['bottom'] : undefined} className={cn('flex-1 bg-bg', className)}>
      <View
        className={cn(
          'min-h-14 flex-row items-center justify-between gap-3 border-b border-hairline py-2',
          d.screen,
        )}
      >
        <Text variant="title" numberOfLines={1} className="min-w-0 flex-1">
          {title}
        </Text>
        {onClose ? <IconButton icon={X} accessibilityLabel={closeLabel} onPress={onClose} /> : null}
      </View>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        <View className={cn('w-full max-w-[640px] self-center py-5', d.screen, d.sectionGap)}>
          {children}
        </View>
      </ScrollView>
      {footer ? (
        <View className={cn('border-t border-hairline py-3', d.screen)}>
          <View className="w-full max-w-[640px] self-center">{footer}</View>
        </View>
      ) : null}
    </Root>
  );
}

export { SheetScreen };
