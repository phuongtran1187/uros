import * as React from 'react';
import { View } from 'react-native';

import { cn } from '@/lib/utils';

type ButtonRowAlign = 'start' | 'end' | 'between' | 'stretch';

type ButtonRowProps = React.ComponentProps<typeof View> & {
  /** 'stretch' gives every button an equal share of the row. */
  align?: ButtonRowAlign;
};

const JUSTIFY: Record<ButtonRowAlign, string> = {
  start: 'justify-start',
  end: 'justify-end',
  between: 'justify-between',
  stretch: '',
};

/** Buttons side by side; they wrap to the next line when the labels don't fit. */
function ButtonRow({ align = 'start', className, children, ...props }: ButtonRowProps) {
  return (
    <View
      className={cn('flex-row flex-wrap items-center gap-2', JUSTIFY[align], className)}
      {...props}
    >
      {align === 'stretch'
        ? React.Children.map(children, (child) =>
            child == null ? null : <View className="min-w-[120px] flex-1">{child}</View>,
          )
        : children}
    </View>
  );
}

export { ButtonRow };
export type { ButtonRowProps };
