import { Link, Redirect, type Href } from 'expo-router';
import { View } from 'react-native';

import { Text } from '@/components/ui/text';

// Dev builds can open straight on another route (for example a preview page
// with query params) so screenshots on a simulator need no taps.
const startRoute = __DEV__ ? process.env.EXPO_PUBLIC_START_ROUTE : undefined;

export default function Home() {
  if (startRoute) return <Redirect href={startRoute as Href} />;
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background p-6">
      <Text className="font-sans-medium text-2xl">urOS</Text>
      {__DEV__ && (
        <Link href="/dev" className="font-sans text-primary">
          Open the component preview
        </Link>
      )}
    </View>
  );
}
