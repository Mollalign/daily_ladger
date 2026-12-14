import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LedgerProvider, useLedgerContext } from '@/src/providers/LedgerProvider';
import { OnboardingScreen } from '@/src/screens/OnboardingScreen';
import { useTheme } from '@/src/theme';

if (Platform.OS !== 'web') {
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);
}

function RootNavigator() {
  const { colors } = useTheme();
  const { hasCompletedOnboarding } = useLedgerContext();

  // First-install gate: keep onboarding outside the main tab stack so once
  // completed or skipped, navigating back from Home never returns to onboarding.
  if (!hasCompletedOnboarding) {
    return <OnboardingScreen />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LedgerProvider>
        <RootNavigator />
      </LedgerProvider>
    </SafeAreaProvider>
  );
}
