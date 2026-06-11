import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  AppState,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider, useToast } from './src/components/ui/Toast';
import { AppNavigator } from './src/navigation/AppNavigator';
import { customCANService } from './src/services/CustomCANService';
import { wireChartBridge } from './src/services/chartBridge';
import { wireLoggingBridge } from './src/services/loggingBridge';
import { useLoggingStore } from './src/store/useLoggingStore';
import { useSettingsStore } from './src/store/useSettingsStore';
import { useConnectionFeedback } from './src/hooks/useConnectionFeedback';
import { useKeepAwake } from './src/hooks/useKeepAwake';
import { palette } from './src/theme/colors';
import { useTheme } from './src/theme/useTheme';

function AppShellContent() {
  const hydrated = useSettingsStore(state => state.hydrated);
  const {accent} = useTheme();
  const {showToast} = useToast();

  useKeepAwake();
  useConnectionFeedback();

  useEffect(() => {
    if (hydrated) {
      wireLoggingBridge(message => showToast(message, 'error'));
      wireChartBridge();
      customCANService.bootstrapFromSettings();
      void useLoggingStore.getState().loadPastSessions();
    }
  }, [hydrated, showToast]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'background' || nextState === 'inactive') {
        const {isLogging, isPaused, pauseSession} = useLoggingStore.getState();
        if (isLogging && !isPaused) {
          pauseSession();
        }
      }
    });
    return () => subscription.remove();
  }, []);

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

function AppShell() {
  return (
    <ToastProvider>
      <AppShellContent />
    </ToastProvider>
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
        <AppShell />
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