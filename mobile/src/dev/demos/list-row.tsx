import { useState } from 'react';
import { View } from 'react-native';

import { ListRow } from '@/components/patterns/list-row';
import { Skeleton } from '@/components/ui/skeleton';

import { Demo } from '../preview-screen';

export function ListRowDemo() {
  const [presses, setPresses] = useState(0);
  return (
    <>
      <Demo label="Leading: icon, emoji, initials" className="flex-col">
        <ListRow
          title="Ăn trưa cùng đội thiết kế"
          subtitle="Ăn uống · Tiền mặt"
          leading={{ icon: 'receipt' }}
          trailing={{ kind: 'money', amount_minor: -185000, currency: 'VND' }}
          toneBySign
        />
        <ListRow
          title="Spotify Family"
          subtitle="Gia hạn 31/12"
          leading={{ emoji: '🎧' }}
          trailing={{ kind: 'badge', text: '2 ngày', tone: 'warning' }}
        />
        <ListRow
          title="Nguyễn Văn An"
          subtitle="Chuyển khoản đến"
          leading={{ avatarText: 'Nguyễn Văn An' }}
          trailing={{ kind: 'money', amount_minor: 2000000, currency: 'VND' }}
          toneBySign
        />
      </Demo>
      <Demo label="Tones on the leading icon" className="flex-col">
        {(['neutral', 'brand', 'gain', 'loss', 'warning', 'info'] as const).map((tone) => (
          <ListRow key={tone} title={tone} leading={{ icon: 'tag' }} tone={tone} />
        ))}
      </Demo>
      <Demo label={`Pressable (pressed ${presses})`} className="flex-col">
        <ListRow
          title="Techcombank"
          subtitle="Thanh toán"
          leading={{ icon: 'wallet' }}
          tone="brand"
          trailing={{ kind: 'money', amount_minor: 48200000, currency: 'VND' }}
          onPress={() => setPresses((n) => n + 1)}
        />
        <ListRow title="Disabled" leading={{ icon: 'wallet' }} onPress={() => {}} disabled />
      </Demo>
      <Demo label="Long text, text and date trailing" className="flex-col">
        <ListRow
          title="Đổ xăng và gửi xe tháng cho xe máy ở chung cư Sunrise City, quận 7, thành phố Hồ Chí Minh"
          subtitle="Đi lại · Tiền mặt · Ghi chú: trả cho cả tháng 12 và nửa đầu tháng 1"
          leading={{ icon: 'tag' }}
          trailing={{ kind: 'money', amount_minor: -1450000, currency: 'VND' }}
          onPress={() => {}}
        />
        <ListRow title="Đi chợ" trailing={{ kind: 'text', text: 'Xong' }} />
        <ListRow title="iCloud+" trailing={{ kind: 'date', iso: '2027-01-08' }} />
      </Demo>
      <Demo label="Loading (caller shows skeletons)" className="flex-col">
        <View className="flex-row items-center gap-3 px-3 py-3">
          <Skeleton className="size-9" />
          <View className="flex-1 gap-1.5">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </View>
        </View>
      </Demo>
    </>
  );
}
