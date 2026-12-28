import { View } from 'react-native';

import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function SeparatorDemo() {
  return (
    <>
      <Demo label="Horizontal" className="flex-col items-stretch">
        <Text>Giao dịch gần đây</Text>
        <Separator />
        <Text tone="secondary">Số dư khả dụng</Text>
      </Demo>
      <Demo label="Vertical">
        <View className="h-6 flex-row items-center gap-3">
          <Text>Thu</Text>
          <Separator orientation="vertical" />
          <Text>Chi</Text>
          <Separator orientation="vertical" />
          <Text>Tiết kiệm</Text>
        </View>
      </Demo>
    </>
  );
}
