import { ChevronRight } from 'lucide-react-native';
import * as React from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon-names';
import { Text } from '@/components/ui/text';
import { ValueText, type TypedValue } from '@/components/ui/value-text';
import { cn } from '@/lib/utils';
import { useDensity } from '@/theme/appearance';
import { TONE_CLASSES, type Tone } from '@/theme/tones';

/** One of: an icon on a tinted square, an emoji, or initials in a circle. */
export type ListRowLeading = { icon: IconName } | { emoji: string } | { avatarText: string };

/** A typed value, a badge, or plain text. */
export type ListRowTrailing =
  TypedValue | { kind: 'badge'; text: string; tone?: Tone } | { kind: 'text'; text: string };

type ListRowProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  title: string;
  subtitle?: string;
  leading?: ListRowLeading;
  trailing?: ListRowTrailing;
  /** Tints the leading icon. */
  tone?: Tone;
  /** Colours a numeric trailing value by its sign (income gain, spending loss). */
  toneBySign?: boolean;
  /** Makes the row a button with a chevron. */
  onPress?: () => void;
  disabled?: boolean;
};

function Leading({ leading, tone = 'neutral' }: { leading: ListRowLeading; tone?: Tone }) {
  if ('avatarText' in leading) return <Avatar name={leading.avatarText} size="md" />;
  const t = TONE_CLASSES[tone];
  return (
    <View
      className={cn('size-9 shrink-0 items-center justify-center rounded-md', t.soft)}
      aria-hidden
    >
      {'icon' in leading ? (
        <Icon name={leading.icon} className={cn('size-[18px]', t.fg)} />
      ) : (
        <Text className="text-body-l">{leading.emoji}</Text>
      )}
    </View>
  );
}

function Trailing({ trailing, toneBySign }: { trailing: ListRowTrailing; toneBySign: boolean }) {
  switch (trailing.kind) {
    case 'badge':
      return (
        <Badge tone={trailing.tone}>
          <Text>{trailing.text}</Text>
        </Badge>
      );
    case 'text':
      return (
        <Text tone="secondary" numberOfLines={1}>
          {trailing.text}
        </Text>
      );
    default:
      return <ValueText value={trailing} variant="label" toneBySign={toneBySign} />;
  }
}

/**
 * Title and subtitle with an optional leading visual and trailing value.
 * Long titles wrap to two lines; the trailing value never shrinks.
 */
function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  tone,
  toneBySign = false,
  onPress,
  disabled,
  className,
  ...props
}: ListRowProps) {
  const { d } = useDensity();
  const content = (
    <>
      {leading ? <Leading leading={leading} tone={tone} /> : null}
      <View className="min-w-0 flex-1 gap-0.5">
        <Text variant="label" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" tone="secondary" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ? (
        <View className="max-w-[45%] shrink-0 items-end">
          <Trailing trailing={trailing} toneBySign={toneBySign} />
        </View>
      ) : null}
      {onPress ? (
        <Icon as={ChevronRight} className="size-4 shrink-0 text-fg-tertiary" aria-hidden />
      ) : null}
    </>
  );
  const base = cn('min-h-11 flex-row items-center rounded-md px-3', d.row, d.rowGap);
  if (!onPress) {
    return (
      <View className={cn(base, className)} {...props}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled}
      aria-disabled={disabled ?? undefined}
      className={cn(
        base,
        'active:bg-surface-2',
        Platform.select({
          web: 'cursor-pointer transition-colors outline-none hover:bg-surface-2 focus-visible:ring-3 focus-visible:ring-brand-ring',
          default: '',
        }),
        disabled && 'opacity-50',
        className,
      )}
      {...(props as React.ComponentProps<typeof Pressable>)}
    >
      {content}
    </Pressable>
  );
}

export { ListRow };
export type { ListRowProps };
