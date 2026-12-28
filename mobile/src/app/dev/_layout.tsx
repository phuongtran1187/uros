import { Redirect, Stack } from 'expo-router';

import { PreviewProvider } from '@/dev/preview-context';

// The component preview only exists in development builds.
export default function DevLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <PreviewProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </PreviewProvider>
  );
}
