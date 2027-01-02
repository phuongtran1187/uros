import type { ReactNode } from 'react';
import { View } from 'react-native';

/** A fixed-height box so a full-screen layout can be shown inside a preview page. */
export function ScreenFrame({ children, tall = false }: { children: ReactNode; tall?: boolean }) {
  return (
    <View
      className={`${tall ? 'h-[680px]' : 'h-[520px]'} w-full overflow-hidden rounded-lg border border-hairline`}
    >
      {children}
    </View>
  );
}
