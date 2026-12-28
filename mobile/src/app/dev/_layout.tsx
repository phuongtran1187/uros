import { Redirect, Stack } from 'expo-router';

// The component preview only exists in development builds.
export default function DevLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
