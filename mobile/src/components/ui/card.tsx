import * as React from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

type CardProps = React.ComponentProps<typeof View> & {
  /** Makes the whole card a button with a pressed state. */
  onPress?: () => void;
  disabled?: boolean;
};

/** Surface, border and corners from the style; padding and gap from the density. */
function Card({ className, onPress, disabled, ...props }: CardProps) {
  const style = useStyle();
  const { d } = useDensity();
  const base = cn(style.card, d.card, d.cardGap);
  if (!onPress) return <View className={cn(base, className)} {...props} />;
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
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn('gap-1', className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text variant="label" className={className} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<typeof View>) {
  const { d } = useDensity();
  return <View className={cn(d.cardGap, className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn('flex-row items-center gap-2', className)} {...props} />;
}

export { Card, CardContent, CardFooter, CardHeader, CardTitle };
export type { CardProps };
