import * as React from 'react';
import { View } from 'react-native';

import * as UI from '@/components/ui/accordion';
import { Text } from '@/components/ui/text';

type AccordionItemProps = {
  /** Unique within its Accordion. */
  value: string;
  title: string;
  subtitle?: string;
  /** Shown before the chevron, e.g. a ValueText total or a Badge. */
  trailing?: React.ReactNode;
  disabled?: boolean;
  children: React.ReactNode;
};

/**
 * An accordion section with a standard header: title, optional subtitle and
 * a trailing value. Place it inside the ui Accordion, which owns open state.
 */
function AccordionItem({
  value,
  title,
  subtitle,
  trailing,
  disabled,
  children,
}: AccordionItemProps) {
  return (
    <UI.AccordionItem value={value}>
      <UI.AccordionTrigger disabled={disabled}>
        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          <View className="min-w-0 flex-1 gap-0.5">
            <Text variant="label">{title}</Text>
            {subtitle ? (
              // The trigger's text class sets body size and fg colour; override both.
              <Text className="font-sans text-caption text-fg-secondary">{subtitle}</Text>
            ) : null}
          </View>
          {trailing ? <View className="shrink-0">{trailing}</View> : null}
        </View>
      </UI.AccordionTrigger>
      <UI.AccordionContent>{children}</UI.AccordionContent>
    </UI.AccordionItem>
  );
}

export { AccordionItem };
export type { AccordionItemProps };
