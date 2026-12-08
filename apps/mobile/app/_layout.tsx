import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider, useApp } from '@/state/AppProvider';
import { colors } from '@/theme';
import { AppText } from '@/ui/primitives';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar style="dark" />
          <Gate />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Holds the UI until the database is open. This is a few hundred milliseconds in
 * practice, and it removes a whole class of empty-state flicker: no screen ever
 * renders with "0 km" before the real numbers arrive.
 */
function Gate() {
  const { ready } = useApp();

  if (!ready) {
    return (
      <View style={styles.splash}>
        <AppText variant="title" tone="primary">
          नर्मदे हर
        </AppText>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="setup" options={{ animation: 'fade' }} />
      <Stack.Screen name="entry/new" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="entry/[id]" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    backgroundColor: colors.bg,
  },
});
