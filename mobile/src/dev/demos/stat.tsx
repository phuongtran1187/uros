import { View } from 'react-native';

import { Delta } from '@/components/patterns/delta';
import { Stat } from '@/components/patterns/stat';
import { Card } from '@/components/ui/card';
import { Grid } from '@/components/ui/grid';

import { Demo } from '../preview-screen';

const vnd = (amount_minor: number) => ({ kind: 'money', amount_minor, currency: 'VND' }) as const;

export function StatDemo() {
  return (
    <>
      <Demo label="Large with delta and caption" className="flex-col">
        <Card>
          <Stat
            label="Ròng tháng 12"
            value={vnd(-1250000)}
            tone="loss"
            delta={vnd(-430000)}
            caption="so với tháng 11"
            size="lg"
          />
        </Card>
      </Demo>
      <Demo label="In a grid; spending rise is bad news" className="flex-col">
        <Grid columns={2} gap="md">
          <Stat label="Thu" value={vnd(32500000)} delta={{ kind: 'percent', value: 3.1 }} />
          <Stat
            label="Chi"
            value={vnd(33750000)}
            delta={{ kind: 'percent', value: 8.4 }}
            deltaPolarity="up-is-bad"
          />
          <Stat label="Tiết kiệm" value={{ kind: 'percent', value: 12.5 }} tone="gain" />
          <Stat
            label="Thời gian học tuần này, tính cả các buổi ôn tập ngắn"
            value={{ kind: 'duration', seconds: 15300 }}
          />
        </Grid>
      </Demo>
      <Demo label="Delta on its own">
        <View className="flex-row flex-wrap gap-4">
          <Delta value={{ kind: 'percent', value: 4.2 }} />
          <Delta value={{ kind: 'percent', value: -4.2 }} />
          <Delta value={{ kind: 'percent', value: 4.2 }} polarity="up-is-bad" />
          <Delta value={{ kind: 'percent', value: 0 }} />
          <Delta value={vnd(150000)} size="md" />
        </View>
      </Demo>
    </>
  );
}
