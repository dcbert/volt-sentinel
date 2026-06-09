import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from './src/components/ui/Toast';
import { AppNavigator } from './src/navigation/AppNavigator';
import { customCANService } from './src/services/CustomCANService';
import { useSettingsStore } from './src/store/useSettingsStore';
import { palette } from './src/theme/colors';
import { useTheme } from './src/theme/useTheme';

function AppShell() {
  const hydrated = useSettingsStore(state => state.hydrated);
  const {accent} = useTheme();

  useEffect(() => {
    if (hydrated) {
      customCANService.bootstrapFromSettings();
    }
  }, [hydrated]);

  if (!hydrated) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={accent.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={palette.background}
        />
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.background,
  },
});