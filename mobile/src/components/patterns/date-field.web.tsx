import * as React from 'react';

import { useLocale } from '@/lib/format/locale-context';

import { DateFieldFace, dayText, type DateFieldProps } from './date-field-shared';

// Web: a transparent <input type="date"> covers the field, so mouse, keyboard
// and screen readers get the browser's own date control; the face underneath
// shows the day in the owner's locale. A click opens the browser's picker.

type PickerInput = HTMLInputElement & { showPicker?: () => void };

function DateField({
  value,
  onChange,
  placeholder,
  accessibilityLabel,
  accessibilityHint,
  minimumDate,
  maximumDate,
  invalid,
  disabled,
  nativeID,
  className,
}: DateFieldProps) {
  const locale = useLocale();
  const [focused, setFocused] = React.useState(false);
  return (
    <DateFieldFace
      text={dayText(value, locale)}
      placeholder={placeholder}
      focused={focused}
      invalid={invalid}
      disabled={disabled}
      className={className}
    >
      <input
        type="date"
        id={nativeID}
        value={value ?? ''}
        min={minimumDate}
        max={maximumDate}
        disabled={disabled}
        aria-label={accessibilityLabel}
        aria-description={accessibilityHint}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          if (e.currentTarget.value) onChange(e.currentTarget.value);
        }}
        onClick={(e) => {
          try {
            (e.currentTarget as PickerInput).showPicker?.();
          } catch {
            // Some browsers refuse showPicker outside a direct user gesture; the input still works.
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: disabled ? 'not-allowed' : 'pointer',
          border: 0,
          padding: 0,
          margin: 0,
        }}
      />
    </DateFieldFace>
  );
}

export { DateField };
export type { DateFieldProps };
