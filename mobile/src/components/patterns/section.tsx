import * as React from 'react';
import { View } from 'react-native';

import { Link } from '@/components/ui/link';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type SectionProps = React.ComponentProps<typeof View> & {
  title: string;
  subtitle?: string;
  /** A link on the right of the title ("See all"); shown only with onTrailingPress. */
  trailingLabel?: string;
  onTrailingPress?: () => void;
};

/** A titled group of content. The heading is a level-3 heading for screen readers. */
function Section({
  title,
  subtitle,
  trailingLabel,
  onTrailingPress,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <View className={cn('gap-2', className)} {...props}>
      <View className="flex-row items-end justify-between gap-3">
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="title">{title}</Text>
          {subtitle ? (
            <Text variant="caption" tone="secondary">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {trailingLabel && onTrailingPress ? (
          <Link onPress={onTrailingPress} className="shrink-0 py-1" suppressHighlighting>
            {trailingLabel}
          </Link>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export { Section };
export type { SectionProps };
