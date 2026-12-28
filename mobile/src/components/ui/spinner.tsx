import * as React from 'react';
import { ActivityIndicator } from 'react-native';

import { cn } from '@/lib/utils';

type SpinnerProps = Omit<React.ComponentProps<typeof ActivityIndicator>, 'size'> & {
  size?: 'sm' | 'lg';
  /** Colour needs the accent- prefix on RN components, e.g. accent-brand. */
  colorClassName?: string;
};

function Spinner({ size = 'sm', colorClassName = 'accent-fg-secondary', ...props }: SpinnerProps) {
  return (
    <ActivityIndicator
      size={size === 'sm' ? 'small' : 'large'}
      colorClassName={cn(colorClassName)}
      accessibilityRole="progressbar"
      {...props}
    />
  );
}

export { Spinner };
export type { SpinnerProps };
