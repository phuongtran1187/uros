import { View } from 'react-native';

import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useDensity } from '@/theme/density';
import { useTheme } from '@/theme/theme-provider';

function Card({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  const { d } = useDensity();
  const theme = useTheme();
  return (
    <TextClassContext.Provider value="text-fg">
      <View
        className={cn(
          'flex-col rounded-lg bg-surface-1',
          theme === 'light' && 'border border-hairline',
          d.card,
          d.cardGap,
          className
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

function CardHeader({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={cn('flex-col gap-1', className)} {...props} />;
}

function CardTitle({
  className,
  ...props
}: React.ComponentProps<typeof Text> & React.RefAttributes<typeof Text>) {
  return <Text variant="title" className={className} {...props} />;
}

function CardDescription({
  className,
  ...props
}: React.ComponentProps<typeof Text> & React.RefAttributes<typeof Text>) {
  return <Text variant="caption" tone="secondary" className={className} {...props} />;
}

function CardContent({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={className} {...props} />;
}

function CardFooter({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  const { d } = useDensity();
  return <View className={cn('flex-row items-center', d.rowGap, className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
