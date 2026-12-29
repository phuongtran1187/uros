import { Settings } from 'lucide-react-native';
import { useState } from 'react';

import { ScreenShell } from '@/components/layout/screen-shell';
import { Callout } from '@/components/patterns/callout';
import { ListRow } from '@/components/patterns/list-row';
import { Section } from '@/components/patterns/section';
import { Stat } from '@/components/patterns/stat';
import { Card } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';

import { Demo } from '../preview-screen';
import { ScreenFrame } from './frame';

export function ScreenShellDemo() {
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(true);
  return (
    <Demo
      label="Title, trailing button, offline banner, pull to refresh (native)"
      className="flex-col"
    >
      <ScreenFrame>
        <ScreenShell
          safeArea={false}
          title="Tài chính"
          headerTrailing={
            <IconButton
              icon={Settings}
              accessibilityLabel="Cài đặt"
              onPress={() => setOffline((o) => !o)}
            />
          }
          banner={
            offline ? (
              <Callout
                tone="warning"
                title="Ngoại tuyến"
                body="Đang hiện dữ liệu lưu lúc 08:00. Nhấn ⚙ để ẩn banner."
              />
            ) : null
          }
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 1000);
          }}
        >
          <Card>
            <Stat
              label="Ròng tháng 12"
              value={{ kind: 'money', amount_minor: -1250000, currency: 'VND' }}
              tone="loss"
              size="lg"
            />
          </Card>
          <Section title="Gần đây">
            {Array.from({ length: 12 }, (_, i) => (
              <ListRow
                key={i}
                title={`Giao dịch ${i + 1}`}
                leading={{ icon: 'receipt' }}
                trailing={{ kind: 'money', amount_minor: -(i + 1) * 25000, currency: 'VND' }}
              />
            ))}
          </Section>
        </ScreenShell>
      </ScreenFrame>
    </Demo>
  );
}
