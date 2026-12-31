import * as React from 'react';
import { View } from 'react-native';

import { cn } from '@/lib/utils';

type GridColumns = 2 | 3 | 4;
type GridGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Same steps as Stack's gap classes (4 px grid): 0, 4, 8, 12, 16, 24. */
const GRID_GAP_PX: Record<GridGap, number> = { none: 0, xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

/** Width of one cell as a percentage string; RN has no CSS grid or calc(). */
function gridBasis(columns: GridColumns): `${number}%` {
  return `${100 / columns}%`;
}

type GridProps = React.ComponentProps<typeof View> & {
  columns?: GridColumns;
  gap?: GridGap;
};

/**
 * Equal-width columns from flex-wrap. Each cell carries half the gap as
 * padding and the container pulls it back with a negative margin, so the
 * gutter is exact without calc().
 */
function Grid({ className, columns = 2, gap = 'md', style, children, ...props }: GridProps) {
  const half = GRID_GAP_PX[gap] / 2;
  return (
    <View
      className={cn('flex-row flex-wrap', className)}
      style={[{ margin: -half }, style]}
      {...props}
    >
      {/* toArray gives each child a stable key (its own key when it has one). */}
      {React.Children.toArray(children).map((child, i) => (
        <View
          key={React.isValidElement(child) && child.key != null ? child.key : i}
          style={{ width: gridBasis(columns), padding: half }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

export { Grid, GRID_GAP_PX, gridBasis };
export type { GridColumns, GridGap, GridProps };
