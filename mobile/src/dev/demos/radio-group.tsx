import { useState } from 'react';
import { View } from 'react-native';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { Demo } from '../preview-screen';

const OPTIONS = [
  { value: 'month', label: 'Hằng tháng' },
  { value: 'year', label: 'Hằng năm, thanh toán một lần vào đầu kỳ và được giảm giá' },
  { value: 'once', label: 'Một lần duy nhất', disabled: true },
];

function Group({ invalid }: { invalid?: boolean }) {
  const [value, setValue] = useState('month');
  return (
    <RadioGroup value={value} onValueChange={setValue}>
      {OPTIONS.map((o) => (
        <View key={o.value} className="flex-row items-center gap-3">
          <RadioGroupItem
            value={o.value}
            disabled={o.disabled}
            invalid={invalid}
            aria-labelledby={`rg-${invalid}-${o.value}`}
          />
          <Label
            nativeID={`rg-${invalid}-${o.value}`}
            disabled={o.disabled}
            className="shrink"
            onPress={() => !o.disabled && setValue(o.value)}
          >
            {o.label}
          </Label>
        </View>
      ))}
    </RadioGroup>
  );
}

export function RadioGroupDemo() {
  return (
    <>
      <Demo label="Controlled (one disabled, long label)" className="flex-col items-stretch">
        <Group />
      </Demo>
      <Demo label="Invalid" className="flex-col items-stretch">
        <Group invalid />
      </Demo>
    </>
  );
}
