import * as React from 'react';
import { Platform, type Role } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type LinkProps = Omit<React.ComponentProps<typeof Text>, 'onPress'> & {
  onPress?: () => void;
};

/** Inline text link: use inside a Text sentence or on its own. Navigation is the caller's. */
function Link({ className, onPress, ...props }: LinkProps) {
  return (
    <Text
      role={'link' as Role}
      onPress={onPress}
      className={cn(
        'text-brand-fg active:opacity-70',
        Platform.select({
          web: 'cursor-pointer outline-none hover:underline focus-visible:underline',
          default: '',
        }),
        className,
      )}
      {...props}
    />
  );
}

export { Link };
export type { LinkProps };
