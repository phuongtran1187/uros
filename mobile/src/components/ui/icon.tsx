import type { LucideIcon, LucideProps } from 'lucide-react-native';
import * as React from 'react';
import { withUniwind } from 'uniwind';

import { iconFor, type IconName } from '@/components/ui/icon-names';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type IconProps = LucideProps &
  ({ as: LucideIcon; name?: undefined } | { name: IconName | (string & {}); as?: undefined });

function IconImpl({ as: IconComponent, ...props }: LucideProps & { as: LucideIcon }) {
  return <IconComponent {...props} />;
}

const StyledIcon = withUniwind(IconImpl, {
  size: {
    fromClassName: 'className',
    styleProperty: 'width',
  },
  color: {
    fromClassName: 'className',
    styleProperty: 'color',
  },
});

/**
 * Lucide icon with `className` support. Pass the component (`as`) in code, or
 * an allow-listed `name` when the icon comes from data; an unknown name renders nothing.
 * The colour follows the surrounding Text colour unless a text-* class is given.
 */
function Icon({ as, name, className, ...props }: IconProps) {
  const textClass = React.useContext(TextClassContext);
  const IconComponent = as ?? (name ? iconFor(name) : undefined);
  if (!IconComponent) return null;
  return (
    <StyledIcon
      as={IconComponent}
      className={cn('size-5 text-fg', textClass, className)}
      {...props}
    />
  );
}

export { Icon };
export type { IconProps };
