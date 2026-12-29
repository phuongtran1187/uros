import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { SplitView } from '@/components/layout/split-view';
import { EmptyState } from '@/components/patterns/empty-state';
import { ListRow } from '@/components/patterns/list-row';
import { Stat } from '@/components/patterns/stat';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';
import { ScreenFrame } from './frame';

const TX = [
  {
    id: '1',
    title: 'Ăn trưa cùng đội thiết kế',
    sub: 'Ăn uống · Tiền mặt',
    amount: -185000,
    icon: 'receipt',
  },
  {
    id: '2',
    title: 'Lương tháng 12',
    sub: 'Thu nhập · Techcombank',
    amount: 32500000,
    icon: 'piggy-bank',
  },
  { id: '3', title: 'Netflix', sub: 'Đăng ký · Visa', amount: -260000, icon: 'repeat' },
  { id: '4', title: 'Đổ xăng', sub: 'Đi lại · Tiền mặt', amount: -90000, icon: 'tag' },
] as const;

export function SplitViewDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const tx = TX.find((t) => t.id === selected);
  return (
    <Demo label="Set width to full on a desktop browser to see both panes" className="flex-col">
      <ScreenFrame>
        <SplitView
          list={
            <ScrollView contentContainerClassName="p-2">
              {TX.map((t) => (
                <ListRow
                  key={t.id}
                  title={t.title}
                  subtitle={t.sub}
                  leading={{ icon: t.icon }}
                  trailing={{ kind: 'money', amount_minor: t.amount, currency: 'VND' }}
                  toneBySign
                  onPress={() => setSelected(t.id)}
                  className={t.id === selected ? 'bg-surface-2' : undefined}
                />
              ))}
            </ScrollView>
          }
          detail={
            tx ? (
              <View className="gap-4 p-5">
                <Stat
                  label={tx.title}
                  value={{ kind: 'money', amount_minor: tx.amount, currency: 'VND' }}
                  caption={tx.sub}
                  size="lg"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onPress={() => setSelected(null)}
                  className="self-start"
                >
                  <Text>Đóng</Text>
                </Button>
              </View>
            ) : null
          }
          emptyDetail={
            <EmptyState icon="receipt" title="Chọn một giao dịch" body="Chi tiết hiện ở đây." />
          }
        />
      </ScreenFrame>
    </Demo>
  );
}
