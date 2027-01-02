import * as React from 'react';
import { Platform, TextInput, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { useLocale } from '@/lib/format/locale-context';
import { minorDigits } from '@/lib/format/money';
import {
  cleanMoneyInput,
  currencyAffix,
  moneyInputText,
  parseMoneyInput,
} from '@/lib/format/money-input';
import { cn } from '@/lib/utils';
import { useDensity, useStyle } from '@/theme/appearance';

// State: the parent owns the committed amount (integer minor units or null);
// the field owns only the text being typed. Typing commits on every change;
// blur rewrites the text in its resting form ("12,5" → "12,50"). A new value
// from the parent replaces the text unless it already reads as that value.

type MoneyInputProps = Omit<
  React.ComponentProps<typeof TextInput>,
  'value' | 'onChange' | 'onChangeText' | 'defaultValue' | 'keyboardType' | 'inputMode'
> & {
  /** Integer minor units (VND: đồng, USD: cents), or null when empty. */
  value: number | null;
  /** ISO 4217 code: sets the symbol and how many decimals are allowed. */
  currency: string;
  onChange: (minor: number | null) => void;
  invalid?: boolean;
};

/** An amount field in the owner's locale. Never produces a float. */
function MoneyInput({
  value,
  currency,
  onChange,
  invalid,
  editable,
  className,
  onFocus,
  onBlur,
  ...props
}: MoneyInputProps) {
  const locale = useLocale();
  const style = useStyle();
  const { d } = useDensity();
  const [focused, setFocused] = React.useState(false);
  const [text, setText] = React.useState(() => moneyInputText(value, currency, locale));

  // Follow a new value, currency or locale from outside (adjusted during render, no effect).
  const [synced, setSynced] = React.useState({ value, currency, locale });
  if (synced.value !== value || synced.currency !== currency || synced.locale !== locale) {
    setSynced({ value, currency, locale });
    if (parseMoneyInput(text, currency, locale) !== value) {
      setText(moneyInputText(value, currency, locale));
    }
  }

  const { symbol, after } = currencyAffix(currency, locale);
  const decimals = minorDigits(currency) > 0;
  const affix = (
    <Text tone="tertiary" aria-hidden>
      {symbol}
    </Text>
  );

  return (
    <View
      className={cn(
        style.control,
        d.input,
        'w-full min-w-0 flex-row items-center gap-2',
        focused && 'border-brand',
        invalid && 'border-loss',
        editable === false && 'opacity-50',
        focused && Platform.select({ web: 'ring-3 ring-brand-ring', default: '' }),
        className,
      )}
    >
      {after ? null : affix}
      <TextInput
        value={text}
        onChangeText={(next) => {
          const cleaned = cleanMoneyInput(next, currency, locale);
          setText(cleaned);
          onChange(parseMoneyInput(cleaned, currency, locale));
        }}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          setText(moneyInputText(value, currency, locale));
          onBlur?.(e);
        }}
        keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
        inputMode={decimals ? 'decimal' : 'numeric'}
        editable={editable}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-full min-w-0 flex-1 font-sans text-body text-fg tabular-nums',
          Platform.select({ web: 'outline-none', default: '' }),
        )}
        placeholderTextColorClassName="accent-fg-tertiary"
        selectionColorClassName="accent-brand-ring"
        cursorColorClassName="accent-brand"
        {...props}
      />
      {after ? affix : null}
    </View>
  );
}

export { MoneyInput };
export type { MoneyInputProps };
