import '@/global.css';

import { PortalHost } from '@rn-primitives/portal';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { navTheme } from '@/lib/theme';
import { useAppearance } from '@/theme/appearance';
import { AppearanceSettingsProvider } from '@/theme/appearance-settings';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'HarmonyOS-Sans': require('../../assets/fonts/HarmonyOS_Sans_Regular.ttf'),
    'HarmonyOS-Sans-Medium': require('../../assets/fonts/HarmonyOS_Sans_Medium.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppearanceSettingsProvider>
        <Navigation />
      </AppearanceSettingsProvider>
    </GestureHandlerRootView>
  );
}

function Navigation() {
  const appearance = useAppearance();
  return (
    <ThemeProvider value={navTheme(appearance)}>
      <StatusBar style={appearance.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
      <PortalHost />
    </ThemeProvider>
  );
}
