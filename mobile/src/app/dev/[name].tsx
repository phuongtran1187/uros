import { useLocalSearchParams } from 'expo-router';

import { Text } from '@/components/ui/text';
import { PreviewScreen } from '@/dev/preview-screen';
import { DEMOS } from '@/dev/registry';

export default function DemoPage() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const entry = DEMOS.find((d) => d.name === name);
  if (!entry) {
    return (
      <PreviewScreen title="Not found" back>
        <Text className="text-fg-secondary">No preview named “{name}”.</Text>
      </PreviewScreen>
    );
  }
  return (
    <PreviewScreen title={entry.title} back>
      <entry.Demo />
    </PreviewScreen>
  );
}
