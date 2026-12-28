import * as React from 'react';
import { Platform, TextInput } from 'react-native';

import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

type InputProps = React.ComponentProps<typeof TextInput> &
  React.RefAttributes<TextInput> & {
    /** Error state: red border and aria-invalid. */
    invalid?: boolean;
  };

/** Surface and corners come from the style setting, height from density. */
function Input({ className, invalid, editable, onFocus, onBlur, ...props }: InputProps) {
  const style = useStyle();
  const { d } = useDensity();
  const [focused, setFocused] = React.useState(false);
  return (
    <TextInput
      className={cn(
        style.control,
        d.input,
        'w-full min-w-0 font-sans text-body text-fg',
        focused && 'border-brand',
        invalid && 'border-loss',
        editable === false && 'opacity-50',
        Platform.select({
          web: 'transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
          default: '',
        }),
        className,
      )}
      placeholderTextColorClassName="accent-fg-tertiary"
      selectionColorClassName="accent-brand-ring"
      cursorColorClassName="accent-brand"
      editable={editable}
      aria-invalid={invalid || undefined}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
