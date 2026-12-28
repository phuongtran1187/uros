import { useState } from 'react';
import { View } from 'react-native';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function InputDemo() {
  const [name, setName] = useState('');
  return (
    <>
      <Demo label="States" className="flex-col items-stretch">
        <Input placeholder="Default" />
        <Input defaultValue="Focus me to see the ring" />
        <Input placeholder="Disabled" editable={false} />
        <Input defaultValue="Số tiền không hợp lệ" invalid />
      </Demo>
      <Demo label="Label + long Vietnamese text" className="flex-col items-stretch">
        <View className="gap-2">
          <Label>Tên khoản chi tiêu định kỳ hằng tháng của gia đình</Label>
          <Input
            placeholder="Ví dụ: tiền điện, nước, internet và các khoản thanh toán đăng ký khác"
            value={name}
            onChangeText={setName}
          />
          <Text variant="caption" tone="tertiary">
            {name.length} ký tự
          </Text>
        </View>
      </Demo>
    </>
  );
}
