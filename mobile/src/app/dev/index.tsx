import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { PreviewScreen } from '@/dev/preview-screen';
import { DEMOS, LEVEL_TITLES, type DemoLevel } from '@/dev/registry';

/** Living style guide: every component, every state, every appearance. */
export default function PreviewIndex() {
  const levels = Object.keys(LEVEL_TITLES) as DemoLevel[];
  return (
    <PreviewScreen title="Component preview">
      {levels.map((level) => {
        const entries = DEMOS.filter((d) => d.level === level);
        if (entries.length === 0) return null;
        return (
          <View key={level} className="gap-2">
            <Text className="font-sans-medium text-overline text-fg-tertiary uppercase">
              {LEVEL_TITLES[level]}
            </Text>
            <View className="overflow-hidden rounded-lg border border-hairline">
              {entries.map((entry, i) => (
                <Pressable
                  key={entry.name}
                  accessibilityRole="link"
                  onPress={() =>
                    router.push({ pathname: '/dev/[name]', params: { name: entry.name } })
                  }
                  className={`bg-surface-1 px-4 py-3 active:bg-surface-2 ${i > 0 ? 'border-t border-hairline' : ''}`}
                >
                  <Text className="text-body text-fg">{entry.title}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        );
      })}
    </PreviewScreen>
  );
}
