import { View } from 'react-native';

import { ToastStack, useToasts } from '@/components/patterns/toast';
import { ButtonRow } from '@/components/patterns/button-row';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function ToastDemo() {
  const { toasts, show, dismiss } = useToasts();
  return (
    <Demo label="Show toasts (bottom of this frame)" className="flex-col">
      <View className="h-[360px] overflow-hidden rounded-lg border border-hairline bg-bg p-3">
        <ButtonRow>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => show({ title: 'Đã lưu giao dịch', tone: 'gain' })}
          >
            <Text>Gain</Text>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onPress={() =>
              show({
                title: 'Đã xoá giao dịch',
                description: 'Ăn trưa cùng đội thiết kế',
                action: { label: 'Hoàn tác', onPress: () => show({ title: 'Đã khôi phục' }) },
                durationMs: 6000,
              })
            }
          >
            <Text>With undo</Text>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onPress={() =>
              show({
                title: 'Không kết nối được máy chủ ở nhà',
                description:
                  'Kiểm tra Tailscale trên điện thoại rồi thử lại. Thông báo này ở lại đến khi bạn đóng.',
                tone: 'loss',
                durationMs: 0,
              })
            }
          >
            <Text>Sticky error</Text>
          </Button>
        </ButtonRow>
        <ToastStack toasts={toasts} onDismiss={dismiss} dismissLabel="Đóng thông báo" />
      </View>
    </Demo>
  );
}
