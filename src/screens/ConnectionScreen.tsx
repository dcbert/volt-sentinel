import { LiquidGlassView } from '@callstack/liquid-glass'; // ← Liquid Glass
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlowButton } from '../components/ui/GlowButton';
import { useScrollBottomInset } from '../hooks/useScrollBottomInset';
import { canService } from '../services/CanService';
import { mockCanService } from '../services/MockCanService';
import { useSettingsStore } from '../store/useSettingsStore';
import { useVehicleStore } from '../store/useVehicleStore';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useTheme } from '../theme/useTheme';

interface ConnectionScreenProps {
  onConnected?: () => void;
}

export function ConnectionScreen({ onConnected }: ConnectionScreenProps) {
  const { accent } = useTheme();
  const bottomInset = useScrollBottomInset();
  const connection = useSettingsStore(state => state.connection);
  const mockDataMode = useSettingsStore(state => state.mockDataMode);
  const mockScenario = useSettingsStore(state => state.mockScenario);
  const status = useVehicleStore(state => state.connectionStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pulse = useSharedValue(0.4);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  useEffect(() => {
    if (status === 'connected') {
      onConnected?.();
    }
  }, [status, onConnected]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: 0.9 + pulse.value * 0.15 }],
  }));

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    canService.configure(connection.host, connection.port);

    try {
      if (mockDataMode === 'inline') {
        mockCanService.start(mockScenario);
        onConnected?.();
        return;
      }
      await canService.connect();
    } catch (connectError) {
      setError(
        connectError instanceof Error
          ? connectError.message
          : 'Failed to connect to OBD adapter',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* <GridBackground /> */}
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={[styles.content, {paddingBottom: bottomInset}]}>
          {/* Pulsing connection ring */}
          <Animated.View
            style={[
              styles.wifiRing,
              ringStyle,
              { borderColor: accent.primary, shadowColor: accent.primary },
            ]}
          />

          <Text style={styles.brand}>VoltSentinel</Text>
          <Text style={styles.subtitle}>Tesla CAN Monitor</Text>

          {/* Liquid Glass Instructions Card */}
          <LiquidGlassView
            style={styles.glassCard}
            tintColor="#0F1621"
          >
            <Text style={styles.instructionTitle}>
              {mockDataMode === 'inline'
                ? 'Inline mock mode'
                : mockDataMode === 'server'
                  ? 'Mock adapter server'
                  : 'Before connecting'}
            </Text>

            {mockDataMode === 'inline' ? (
              <>
                <Text style={styles.instruction}>
                  Simulated CAN data runs inside the app ({mockScenario} scenario).
                </Text>
                <Text style={styles.instruction}>
                  No network required — tap connect to preview the dashboard.
                </Text>
              </>
            ) : mockDataMode === 'server' ? (
              <>
                <Text style={styles.instruction}>
                  1. Run `npm run mock:adapter` on your dev machine
                </Text>
                <Text style={styles.instruction}>
                  2. App targets {connection.host}:{connection.port}
                </Text>
                <Text style={styles.instruction}>
                  3. Tap connect — full Panda UDP path with mock frames
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.instruction}>
                  1. Join the OBD Wi-Fi network on this device
                </Text>
                <Text style={styles.instruction}>
                  2. Tap connect — adapter at {connection.host}:{connection.port}
                </Text>
              </>
            )}
          </LiquidGlassView>

          {
          !loading && status !== 'connected' &&

          <GlowButton
            title="CONNECT TO OBD"
            onPress={handleConnect}
            loading={loading}
          />
 }
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {loading ? (
            <View style={styles.statusRow}>
              <ActivityIndicator color={accent.primary} size="small" />
              <Text style={styles.status}>Establishing Panda UDP link…</Text>
            </View>
          ) : (
            <Text style={styles.status}>
              Status: {status === 'disconnected' ? 'Ready' : status}
            </Text>
          )}

          <Text style={styles.hint}>
            Use the Settings tab below to configure mock data or adapter IP without connecting.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.xl,
  },
  wifiRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    alignSelf: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 24,
  },
  brand: {
    ...typography.title,
    color: palette.textPrimary,
    textAlign: 'center',
    fontSize: 32,
    letterSpacing: 1,
  },
  subtitle: {
    ...typography.subtitle,
    color: palette.textSecondary,
    textAlign: 'center',
    marginTop: -12,
  },
  glassCard: {
    borderRadius: spacing.cardRadius,
    padding: spacing.lg,
    gap: spacing.sm,
    // Fallback for older iOS / Android
    backgroundColor: palette.glass,
    borderWidth: 1,
    borderColor: palette.glassBorder,
  },
  instructionTitle: {
    ...typography.label,
    color: palette.textSecondary,
    marginBottom: spacing.xs,
  },
  instruction: {
    ...typography.body,
    color: palette.textPrimary,
  },
  status: {
    ...typography.caption,
    color: palette.textMuted,
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  error: {
    ...typography.caption,
    color: palette.danger,
    textAlign: 'center',
  },
  hint: {
    ...typography.caption,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});