import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import * as React from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';
import { useLocale } from '@/lib/format/locale-context';
import { INTL_LOCALE } from '@/lib/format/locale';
import { useAppearance } from '@/theme/appearance';

import {
  DateFieldFace,
  dateToDay,
  dayText,
  dayToDate,
  type DateFieldProps,
} from './date-field-shared';

// iOS: the field opens a dialog with the inline calendar; picking a day
// commits it and closes, Done or the overlay closes without a change.
// Android: the system date dialog; OK commits, Cancel leaves the value.

function DateField({
  value,
  onChange,
  placeholder,
  accessibilityLabel,
  accessibilityHint,
  doneLabel = 'Done',
  minimumDate,
  maximumDate,
  invalid,
  disabled,
  nativeID,
  className,
}: DateFieldProps) {
  const locale = useLocale();
  const { mode } = useAppearance();
  const [open, setOpen] = React.useState(false);
  const text = dayText(value, locale);
  const current = value ? dayToDate(value) : new Date();
  const min = minimumDate ? dayToDate(minimumDate) : undefined;
  const max = maximumDate ? dayToDate(maximumDate) : undefined;

  const openPicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode: 'date',
        minimumDate: min,
        maximumDate: max,
        onChange: (event, date) => {
          if (event.type === 'set' && date) onChange(dateToDay(date));
        },
      });
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <Pressable
        role="button"
        nativeID={nativeID}
        accessibilityLabel={text ? `${accessibilityLabel}: ${text}` : accessibilityLabel}
        accessibilityHint={accessibilityHint}
        disabled={disabled}
        aria-disabled={disabled ?? undefined}
        aria-invalid={invalid || undefined}
        onPress={openPicker}
        className={className}
      >
        <DateFieldFace
          text={text}
          placeholder={placeholder}
          focused={open}
          invalid={invalid}
          disabled={disabled}
        />
      </Pressable>
      {Platform.OS === 'ios' ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="gap-2 p-4">
            <DialogTitle>{accessibilityLabel}</DialogTitle>
            <DateTimePicker
              value={current}
              mode="date"
              display="inline"
              locale={INTL_LOCALE[locale]}
              themeVariant={mode}
              minimumDate={min}
              maximumDate={max}
              onChange={(event, date) => {
                if (event.type === 'set' && date) {
                  onChange(dateToDay(date));
                  setOpen(false);
                }
              }}
            />
            <View className="flex-row justify-end">
              <Button variant="ghost" size="sm" onPress={() => setOpen(false)}>
                <Text>{doneLabel}</Text>
              </Button>
            </View>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}

export { DateField };
export type { DateFieldProps };
