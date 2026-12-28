import { Icon } from '@/components/ui/icon';
import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useStyle } from '@/theme/appearance';
import { cva, type VariantProps } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

const alertVariants = cva('relative w-full px-4 py-3', {
  variants: {
    variant: {
      default: '',
      destructive: 'border-loss',
    },
  },
  defaultVariants: { variant: 'default' },
});

const alertIconVariants = cva('size-4', {
  variants: { variant: { default: 'text-fg-secondary', destructive: 'text-loss-fg' } },
  defaultVariants: { variant: 'default' },
});

type AlertProps = React.ComponentProps<typeof View> &
  React.RefAttributes<View> &
  VariantProps<typeof alertVariants> & {
    icon: LucideIcon;
    iconClassName?: string;
  };

function Alert({ className, variant, children, icon, iconClassName, ...props }: AlertProps) {
  const style = useStyle();
  return (
    <TextClassContext.Provider value={variant === 'destructive' ? 'text-loss-fg' : 'text-fg'}>
      <View
        role="alert"
        className={cn(alertVariants({ variant }), style.card, className)}
        {...props}
      >
        <View className="absolute top-3.5 left-4">
          <Icon as={icon} className={cn(alertIconVariants({ variant }), iconClassName)} />
        </View>
        {children}
      </View>
    </TextClassContext.Provider>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text variant="label" className={cn('pl-7', className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn('pl-7 text-fg-secondary', className)} {...props} />;
}

export { Alert, AlertDescription, AlertTitle, alertVariants };
export type { AlertProps };
