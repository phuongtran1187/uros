import * as React from 'react';
import { Platform, TextInput } from 'react-native';

import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

type TextareaProps = React.ComponentProps<typeof TextInput> &
  React.RefAttributes<TextInput> & {
    /** Error state: red border and aria-invalid. */
    invalid?: boolean;
  };

function Textarea({
  className,
  invalid,
  editable,
  multiline = true,
  // On web numberOfLines sets the initial height; on native it is the maximum.
  numberOfLines = Platform.select({ web: 3, default: 8 }),
  onFocus,
  onBlur,
  ...props
}: TextareaProps) {
  const style = useStyle();
  const { density } = useDensity();
  const [focused, setFocused] = React.useState(false);
  return (
    <TextInput
      className={cn(
        style.control,
        'min-h-24 w-full min-w-0 font-sans text-body text-fg',
        density === 'compact' ? 'px-3 py-2' : 'px-4 py-3',
        focused && 'border-brand',
        invalid && 'border-loss',
        editable === false && 'opacity-50',
        Platform.select({
          web: 'field-sizing-content resize-y transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-ring disabled:cursor-not-allowed',
          default: '',
        }),
        className,
      )}
      placeholderTextColorClassName="accent-fg-tertiary"
      selectionColorClassName="accent-brand-ring"
      cursorColorClassName="accent-brand"
      multiline={multiline}
      numberOfLines={numberOfLines}
      textAlignVertical="top"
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

export { Textarea };
export type { TextareaProps };
