import * as React from 'react';
import { View } from 'react-native';

import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

/** Props a FormField hands to its control so label, hint and error reach screen readers. */
export type FieldControlProps = {
  accessibilityLabel: string;
  accessibilityHint?: string;
  invalid: boolean;
  nativeID: string;
};

type FormFieldProps = Omit<React.ComponentProps<typeof View>, 'children'> & {
  label: string;
  hint?: string;
  /** Replaces the hint and marks the control invalid. */
  error?: string;
  /** Adds a visual marker; the control still decides what is valid. */
  required?: boolean;
  /** The control, given the accessibility props to spread on it. */
  children: (control: FieldControlProps) => React.ReactNode;
};

/**
 * Label, control, hint or error, wired together. The error replaces the hint
 * and is announced when it appears.
 */
function FormField({
  label,
  hint,
  error,
  required,
  children,
  className,
  ...props
}: FormFieldProps) {
  const id = React.useId().replace(/:/g, '');
  const message = error ?? hint;
  return (
    <View className={cn('gap-1.5', className)} {...props}>
      <Label nativeID={`${id}-label`}>
        {label}
        {required ? (
          <Text className="text-loss-fg" aria-hidden>
            {' *'}
          </Text>
        ) : null}
      </Label>
      {children({
        accessibilityLabel: label,
        accessibilityHint: message,
        invalid: !!error,
        nativeID: `${id}-control`,
      })}
      {message ? (
        <Text
          variant="caption"
          tone={error ? 'loss' : 'secondary'}
          role={error ? 'alert' : undefined}
          aria-live={error ? 'polite' : undefined}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

export { FormField };
export type { FormFieldProps };
