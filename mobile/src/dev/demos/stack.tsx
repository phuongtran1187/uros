import { View } from 'react-native';

import { Stack } from '@/components/ui/stack';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const GAPS = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

function Box({ label = '' }: { label?: string }) {
  return (
    <View className="h-8 min-w-8 items-center justify-center rounded-sm bg-brand-weak px-2">
      <Text variant="caption" tone="brand">
        {label}
      </Text>
    </View>
  );
}

export function StackDemo() {
  return (
    <>
      {GAPS.map((g) => (
        <Demo key={g} label={`Row, gap ${g}`}>
          <Stack direction="row" gap={g}>
            <Box label="1" />
            <Box label="2" />
            <Box label="3" />
          </Stack>
        </Demo>
      ))}
      <Demo label="Column, gap md" className="flex-col items-stretch">
        <Stack gap="md">
          <Box label="1" />
          <Box label="2" />
        </Stack>
      </Demo>
      <Demo label="Align and justify (between, centre)" className="flex-col items-stretch">
        <Stack
          direction="row"
          justify="between"
          align="center"
          className="h-16 rounded-md bg-surface-1 px-3"
        >
          <Box label="start" />
          <Box label="mid" />
          <Box label="end" />
        </Stack>
      </Demo>
      <Demo label="Wrap with long Vietnamese labels" className="flex-col items-stretch">
        <Stack direction="row" wrap gap="sm">
          {[
            'Ăn uống',
            'Đi lại',
            'Nhà cửa và tiện ích',
            'Giáo dục',
            'Sức khỏe',
            'Giải trí cuối tuần',
          ].map((l) => (
            <Box key={l} label={l} />
          ))}
        </Stack>
      </Demo>
    </>
  );
}
