import { View } from 'react-native';

import { Text } from '@/components/ui/text';

/**
 * What a node shows when the app can't render it: its fallback text, or in
 * development a neutral row so the gap is visible. Release builds hide it.
 */
export function NodeFallback({
  text,
  type,
  strict,
}: {
  text?: string;
  type: string;
  strict: boolean;
}) {
  if (text) return <Text tone="secondary">{text}</Text>;
  if (!strict) return null;
  return (
    <View className="rounded-md border border-dashed border-hairline px-3 py-2">
      <Text variant="caption" tone="tertiary">
        {type}: update the app to see this.
      </Text>
    </View>
  );
}
