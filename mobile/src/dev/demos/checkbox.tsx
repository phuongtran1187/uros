import { useState } from 'react';
import { View } from 'react-native';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

import { Demo } from '../preview-screen';

export function CheckboxDemo() {
  const [agree, setAgree] = useState(true);
  const [remind, setRemind] = useState(false);
  return (
    <>
      <Demo label="States">
        <Checkbox checked={false} onCheckedChange={() => {}} aria-label="Unchecked" />
        <Checkbox checked onCheckedChange={() => {}} aria-label="Checked" />
        <Checkbox checked={false} disabled onCheckedChange={() => {}} aria-label="Disabled" />
        <Checkbox checked disabled onCheckedChange={() => {}} aria-label="Disabled checked" />
        <Checkbox checked={false} invalid onCheckedChange={() => {}} aria-label="Invalid" />
      </Demo>
      <Demo label="Controlled with long labels" className="flex-col items-stretch">
        <View className="flex-row items-center gap-3">
          <Checkbox checked={agree} onCheckedChange={setAgree} aria-labelledby="agree" />
          <Label nativeID="agree" onPress={() => setAgree(!agree)}>
            Tôi đồng ý lưu dữ liệu tài chính cá nhân trên máy chủ riêng của mình
          </Label>
        </View>
        <View className="flex-row items-center gap-3">
          <Checkbox checked={remind} onCheckedChange={setRemind} aria-labelledby="remind" />
          <Label nativeID="remind" onPress={() => setRemind(!remind)}>
            Nhắc tôi trước khi gói đăng ký được gia hạn
          </Label>
        </View>
      </Demo>
    </>
  );
}
