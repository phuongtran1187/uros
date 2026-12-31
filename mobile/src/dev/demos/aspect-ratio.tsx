import { View } from 'react-native';

import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

const RATIOS = [
  ['1 / 1', 1],
  ['4 / 3', 4 / 3],
  ['16 / 9', 16 / 9],
] as const;

export function AspectRatioDemo() {
  return (
    <Demo label="Ratios (width / height)">
      {RATIOS.map(([label, ratio]) => (
        <View key={label} className="w-28">
          <AspectRatio ratio={ratio}>
            <View className="size-full items-center justify-center rounded-md bg-surface-2">
              <Text variant="caption">{label}</Text>
            </View>
          </AspectRatio>
        </View>
      ))}
    </Demo>
  );
}
