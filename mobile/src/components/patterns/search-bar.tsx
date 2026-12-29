import { Search, X } from 'lucide-react-native';
import * as React from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

type SearchBarProps = Omit<
  React.ComponentProps<typeof TextInput>,
  'value' | 'onChangeText' | 'onSubmitEditing'
> & {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: (text: string) => void;
  /** Screen-reader label of the clear button. */
  clearLabel: string;
};

/** A search field with a clear button. Escape clears it on web. */
function SearchBar({
  value,
  onChangeText,
  onSubmit,
  clearLabel,
  className,
  onFocus,
  onBlur,
  ...props
}: SearchBarProps) {
  const style = useStyle();
  const { d } = useDensity();
  const [focused, setFocused] = React.useState(false);
  const input = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <View
      className={cn(
        style.control,
        d.input,
        'w-full min-w-0 flex-row items-center gap-2',
        focused && 'border-brand',
        focused && Platform.select({ web: 'ring-3 ring-brand-ring', default: '' }),
        className,
      )}
    >
      <Icon as={Search} className="size-4 text-fg-tertiary" aria-hidden />
      <TextInput
        ref={input}
        role="searchbox"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={() => onSubmit?.(value)}
        onKeyPress={(e) => {
          if (e.nativeEvent.key === 'Escape' && value) onChangeText('');
        }}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        returnKeyType="search"
        enterKeyHint="search"
        autoCorrect={false}
        className={cn(
          'h-full min-w-0 flex-1 font-sans text-body text-fg',
          Platform.select({ web: 'outline-none', default: '' }),
        )}
        placeholderTextColorClassName="accent-fg-tertiary"
        selectionColorClassName="accent-brand-ring"
        cursorColorClassName="accent-brand"
        {...props}
      />
      {value ? (
        <Pressable
          role="button"
          accessibilityLabel={clearLabel}
          hitSlop={12}
          onPress={() => {
            onChangeText('');
            input.current?.focus();
          }}
          className={cn(
            'size-5 items-center justify-center rounded-full bg-surface-3',
            Platform.select({
              web: 'cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-brand-ring',
              default: '',
            }),
          )}
        >
          <Icon as={X} className="size-3 text-fg-secondary" />
        </Pressable>
      ) : null}
    </View>
  );
}

export { SearchBar };
export type { SearchBarProps };
