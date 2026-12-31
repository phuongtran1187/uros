import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

import { Demo } from '../preview-screen';

export function PopoverDemo() {
  return (
    <>
      <Demo label="Bottom">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Text>Chi tiết ngân sách</Text>
            </Button>
          </PopoverTrigger>
          <PopoverContent side="bottom" align="start">
            <View className="gap-1">
              <Text variant="label">Ăn uống tháng này</Text>
              <Text tone="secondary">
                Đã chi 3.420.000 ₫ trên 5.000.000 ₫. Còn 12 ngày, trung bình 131.000 ₫ mỗi ngày nếu
                giữ trong hạn mức.
              </Text>
            </View>
          </PopoverContent>
        </Popover>
      </Demo>
      <Demo label="Top, with action">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="secondary">
              <Text>Gợi ý</Text>
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="center">
            <View className="gap-3">
              <Text tone="secondary">Gói Spotify sắp đến hạn vào ngày mai.</Text>
              <Button size="sm" variant="destructive">
                <Text>Huỷ đăng ký</Text>
              </Button>
            </View>
          </PopoverContent>
        </Popover>
      </Demo>
    </>
  );
}
