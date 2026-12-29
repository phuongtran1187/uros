import * as React from 'react';
import { ActionSheetIOS } from 'react-native';

import { useAppearance } from '@/theme/appearance';

import type { ActionMenuItem, ActionMenuProps } from './action-menu-shared';

/** A list of actions behind a trigger: the system action sheet on iOS. */
function ActionMenu({ items, onSelect, title, cancelLabel, children }: ActionMenuProps) {
  const { mode } = useAppearance();
  const open = () => {
    const destructive = items.flatMap((item, i) => (item.destructive ? [i] : []));
    const disabled = items.flatMap((item, i) => (item.disabled ? [i] : []));
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        options: [...items.map((item) => item.label), cancelLabel],
        cancelButtonIndex: items.length,
        destructiveButtonIndex: destructive,
        disabledButtonIndices: disabled,
        userInterfaceStyle: mode,
      },
      (index) => {
        if (index < items.length) onSelect(items[index].id);
      },
    );
  };
  return React.cloneElement(children, { onPress: open });
}

export { ActionMenu };
export type { ActionMenuItem, ActionMenuProps };
