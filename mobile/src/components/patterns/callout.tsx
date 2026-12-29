import * as React from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon-names';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { TONE_CLASSES, type Tone } from '@/theme/tones';

const DEFAULT_ICON: Record<Tone, IconName> = {
  neutral: 'info',
  brand: 'sparkles',
  gain: 'check-circle',
  loss: 'alert-triangle',
  warning: 'alert-triangle',
  info: 'info',
};

type CalloutProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  tone?: Tone;
  title?: string;
  body: string;
  /** Defaults to the tone's icon. */
  icon?: IconName;
};

/**
 * A highlighted message inside content. The tint carries meaning (warning,
 * loss…), so it is the same in both styles. Warnings and losses are announced.
 */
function Callout({ tone = 'info', title, body, icon, className, ...props }: CalloutProps) {
  const t = TONE_CLASSES[tone];
  return (
    <View
      role={tone === 'warning' || tone === 'loss' ? 'alert' : undefined}
      className={cn('flex-row gap-3 rounded-lg border px-4 py-3', t.soft, t.border, className)}
      {...props}
    >
      <Icon
        name={icon ?? DEFAULT_ICON[tone]}
        className={cn('mt-0.5 size-[18px]', t.fg)}
        aria-hidden
      />
      <View className="min-w-0 flex-1 gap-0.5">
        {title ? <Text variant="label">{title}</Text> : null}
        <Text tone="secondary">{body}</Text>
      </View>
    </View>
  );
}

export { Callout };
export type { CalloutProps };
