import { View } from 'react-native';

import { Grid, type GridColumns } from '@/components/ui/grid';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

function Cell({ label }: { label: string }) {
  return (
    <View className="h-16 items-center justify-center rounded-md bg-surface-2 px-2">
      <Text variant="caption" className="text-center">
        {label}
      </Text>
    </View>
  );
}

export function GridDemo() {
  return (
    <>
      {([2, 3, 4] as GridColumns[]).map((c) => (
        <Demo key={c} label={`${c} columns, gap md`} className="flex-col items-stretch">
          <Grid columns={c}>
            {Array.from({ length: c * 2 - 1 }, (_, i) => (
              <Cell key={i} label={String(i + 1)} />
            ))}
          </Grid>
        </Demo>
      ))}
      <Demo label="Gap xs / lg" className="flex-col items-stretch">
        <Grid columns={3} gap="xs">
          {['a', 'b', 'c', 'd'].map((l) => (
            <Cell key={l} label={l} />
          ))}
        </Grid>
        <Grid columns={3} gap="lg">
          {['a', 'b', 'c', 'd'].map((l) => (
            <Cell key={l} label={l} />
          ))}
        </Grid>
      </Demo>
      <Demo label="Empty and long Vietnamese text" className="flex-col items-stretch">
        <Grid columns={2}>{null}</Grid>
        <Grid columns={2}>
          <Cell label="Thanh toán hóa đơn điện nước hàng tháng" />
          <Cell label="Tiết kiệm" />
        </Grid>
      </Demo>
    </>
  );
}
