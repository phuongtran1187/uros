import { useState } from 'react';
import { View } from 'react-native';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { Demo } from '../preview-screen';

export function SwitchDemo() {
  const [on, setOn] = useState(true);
  return (
    <>
      <Demo label="States">
        <Switch checked={false} onCheckedChange={() => {}} aria-label="Off" />
        <Switch checked onCheckedChange={() => {}} aria-label="On" />
        <Switch checked={false} disabled onCheckedChange={() => {}} aria-label="Disabled off" />
        <Switch checked disabled onCheckedChange={() => {}} aria-label="Disabled on" />
      </Demo>
      <Demo label="Controlled with long label" className="flex-col items-stretch">
        <View className="flex-row items-center justify-between gap-4">
          <Label className="flex-1" nativeID="sw" onPress={() => setOn(!on)}>
            Gửi thông báo nhắc nhở thói quen mỗi buổi sáng trước giờ làm việc
          </Label>
          <Switch checked={on} onCheckedChange={setOn} aria-labelledby="sw" />
        </View>
      </Demo>
    </>
  );
}
