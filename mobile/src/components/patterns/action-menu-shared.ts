import type { LucideIcon } from 'lucide-react-native';
import type * as React from 'react';

// ActionMenu: the same items on every platform. iOS shows the system action
// sheet (action-menu.ios.tsx); web and Android show a dropdown (action-menu.tsx).

export type ActionMenuItem = {
  id: string;
  label: string;
  /** Shown in the dropdown; the iOS sheet has no icons. */
  icon?: LucideIcon;
  destructive?: boolean;
  disabled?: boolean;
};

export type ActionMenuProps = {
  items: ActionMenuItem[];
  onSelect: (id: string) => void;
  /** Heading of the menu or sheet. */
  title?: string;
  /** The iOS sheet's cancel button; the dropdown closes on outside press or Escape. */
  cancelLabel: string;
  /** The trigger: one pressable element (a Button, an IconButton). */
  children: React.ReactElement<{ onPress?: () => void }>;
};
