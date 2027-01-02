import * as React from 'react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

import type { ActionMenuItem, ActionMenuProps } from './action-menu-shared';

/** A list of actions behind a trigger: a dropdown on web and Android. */
function ActionMenu({ items, onSelect, title, children }: ActionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {title ? (
          <>
            <DropdownMenuLabel>{title}</DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        ) : null}
        {items.map((item) => (
          <DropdownMenuItem
            key={item.id}
            variant={item.destructive ? 'destructive' : 'default'}
            disabled={item.disabled}
            onPress={() => onSelect(item.id)}
          >
            {item.icon ? (
              <Icon
                as={item.icon}
                className={cn('size-4', item.destructive ? 'text-loss-fg' : 'text-fg-secondary')}
              />
            ) : null}
            <Text>{item.label}</Text>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { ActionMenu };
export type { ActionMenuItem, ActionMenuProps };
