import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';

import { Button, type ButtonProps } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

type IconButtonProps = Omit<ButtonProps, 'size' | 'children'> & {
  /** A lucide icon component. */
  icon: LucideIcon;
  /** Required: there is no visible text. */
  accessibilityLabel: string;
  iconSize?: number;
};

const ICON_TONE = {
  primary: 'text-on-brand',
  destructive: 'text-on-brand',
  secondary: 'text-fg',
  ghost: 'text-fg',
  outline: 'text-fg',
} as const;

function IconButton({
  icon,
  accessibilityLabel,
  iconSize = 18,
  variant = 'ghost',
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      size="icon"
      variant={variant}
      accessibilityLabel={accessibilityLabel}
      className={className}
      {...props}
    >
      <Icon as={icon} size={iconSize} className={cn(ICON_TONE[variant ?? 'ghost'])} aria-hidden />
    </Button>
  );
}

export { IconButton };
export type { IconButtonProps };
