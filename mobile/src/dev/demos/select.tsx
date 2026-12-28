import { useState } from 'react';
import { View } from 'react-native';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type Option,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

import { Demo } from '../preview-screen';

const CATEGORIES = [
  'Ăn uống',
  'Di chuyển',
  'Nhà ở',
  'Hóa đơn điện nước, internet và các khoản thanh toán định kỳ khác',
  'Giải trí',
];

function Field({
  disabled,
  invalid,
  initial,
}: {
  disabled?: boolean;
  invalid?: boolean;
  initial?: Option;
}) {
  const [value, setValue] = useState<Option>(initial);
  return (
    <Select value={value} onValueChange={setValue} disabled={disabled}>
      <SelectTrigger invalid={invalid} className="w-full">
        <SelectValue placeholder="Chọn danh mục" />
      </SelectTrigger>
      <SelectContent>
        {CATEGORIES.map((c) => (
          <SelectItem key={c} value={c} label={c} />
        ))}
      </SelectContent>
    </Select>
  );
}

export function SelectDemo() {
  return (
    <>
      <Demo label="Default / selected (long label)" className="flex-col items-stretch">
        <View className="gap-2">
          <Label>Danh mục</Label>
          <Field />
        </View>
        <Field initial={{ value: CATEGORIES[3], label: CATEGORIES[3] }} />
      </Demo>
      <Demo label="Disabled / invalid" className="flex-col items-stretch">
        <Field disabled />
        <Field invalid />
      </Demo>
    </>
  );
}
