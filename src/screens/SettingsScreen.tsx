import { LiquidGlassView } from '@callstack/liquid-glass';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlowButton } from '../components/ui/GlowButton';
import { GridBackground } from '../components/ui/GridBackground';
import {
  DASHBOARD_CARD_LABELS,
  type DashboardCardId,
} from '../config/dashboardLayout';
import { canService } from '../services/CanService';
import { mockCanService } from '../services/MockCanService';
import { getMockServerHost, useSettingsStore } from '../store/useSettingsStore';
import { useVehicleStore } from '../store/useVehicleStore';
import { ACCENT_COLORS, palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useTheme } from '../theme/useTheme';
import type { MockScenario, ThemeAccent, UnitSystem } from '../types/settings';

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { accent } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        active && {
          backgroundColor: accent.muted,
          borderColor: accent.primary,
        },
      ]}>
      <Text style={[styles.chipLabel, active && { color: accent.primary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SettingsScreen() {
  const settings = useSettingsStore();
  const status = useVehicleStore(state => state.connectionStatus);
  const { accent } = useTheme();

  const [host, setHost] = useState(settings.connection.host);
  const [port, setPort] = useState(String(settings.connection.port));
  const [reconnecting, setReconnecting] = useState(false);

  const handleReconnect = async () => {
    setReconnecting(true);
    mockCanService.stop();
    canService.disconnect();
    canService.configure(host, Number(port) || 1338);
    settings.setConnection(host, Number(port) || 1338);

    try {
      if (settings.mockDataMode === 'inline') {
        mockCanService.start(settings.mockScenario);
      } else {
        await canService.connect();
      }
    } finally {
      setReconnecting(false);
    }
  };

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>SETTINGS</Text>

          {/* Connection */}
          <SectionTitle>Connection</SectionTitle>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Text style={styles.meta}>
              Status: <Text style={{ color: accent.primary }}>{status}</Text>
            </Text>

            <TextInput
              style={styles.input}
              value={host}
              onChangeText={setHost}
              placeholder="IP Address"
              placeholderTextColor={palette.textMuted}
            />
            <TextInput
              style={styles.input}
              value={port}
              onChangeText={setPort}
              keyboardType="number-pad"
              placeholder="Port"
              placeholderTextColor={palette.textMuted}
            />

            <GlowButton
              title="RECONNECT"
              onPress={handleReconnect}
              loading={reconnecting}
              style={styles.reconnectButton}
            />
          </LiquidGlassView>

          {/* Units */}
          <SectionTitle>Units</SectionTitle>
          <View style={styles.chipRow}>
            {(['metric', 'imperial'] as UnitSystem[]).map(unit => (
              <Chip
                key={unit}
                label={unit}
                active={settings.units === unit}
                onPress={() => settings.setUnits(unit)}
              />
            ))}
          </View>

          {/* Accent Theme */}
          <SectionTitle>Accent Theme</SectionTitle>
          <View style={styles.chipRow}>
            {(Object.keys(ACCENT_COLORS) as ThemeAccent[]).map(key => (
              <Chip
                key={key}
                label={key}
                active={settings.accent === key}
                onPress={() => settings.setAccent(key)}
              />
            ))}
          </View>

          {/* Dashboard Layout */}
          <SectionTitle>Dashboard Layout</SectionTitle>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            {[...settings.dashboardCards]
              .sort((a, b) => a.order - b.order)
              .map(card => (
                <View key={card.id} style={styles.cardRow}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardLabel}>
                      {DASHBOARD_CARD_LABELS[card.id as DashboardCardId]}
                    </Text>
                    <View style={styles.moveRow}>
                      <Pressable onPress={() => settings.moveCard(card.id, 'up')}>
                        <Text style={styles.moveAction}>↑</Text>
                      </Pressable>
                      <Pressable onPress={() => settings.moveCard(card.id, 'down')}>
                        <Text style={styles.moveAction}>↓</Text>
                      </Pressable>
                    </View>
                  </View>
                  <Switch
                    value={card.visible}
                    onValueChange={() => settings.toggleCardVisibility(card.id)}
                    trackColor={{ false: '#333', true: accent.muted }}
                    thumbColor={card.visible ? accent.primary : '#888'}
                  />
                </View>
              ))}

            <Pressable onPress={settings.resetDashboardLayout}>
              <Text style={[styles.reset, { color: accent.primary }]}>
                Reset layout
              </Text>
            </Pressable>
          </LiquidGlassView>

          {/* Development */}
          <SectionTitle>Development</SectionTitle>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Text style={styles.devHint}>
              Mock server host: {getMockServerHost()}:1338
            </Text>

            <View style={styles.chipRow}>
              <Chip
                label="Live adapter"
                active={settings.mockDataMode === 'off'}
                onPress={() => settings.applyLiveAdapterConnection()}
              />
              <Chip
                label="Mock server"
                active={settings.mockDataMode === 'server'}
                onPress={() => settings.applyMockServerConnection()}
              />
              <Chip
                label="Inline mock"
                active={settings.mockDataMode === 'inline'}
                onPress={() => settings.setMockDataMode('inline')}
              />
            </View>

            <Text style={styles.devSubheading}>Mock scenario</Text>
            <View style={styles.chipRow}>
              {(['driving', 'charging', 'parked'] as MockScenario[]).map(scenario => (
                <Chip
                  key={scenario}
                  label={scenario}
                  active={settings.mockScenario === scenario}
                  onPress={() => settings.setMockScenario(scenario)}
                />
              ))}
            </View>

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>CAN logging</Text>
              <Switch
                value={settings.loggingEnabled}
                onValueChange={settings.setLoggingEnabled}
                trackColor={{ false: '#333', true: accent.muted }}
                thumbColor={settings.loggingEnabled ? accent.primary : '#888'}
              />
            </View>
          </LiquidGlassView>
        </ScrollView>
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
  scroll: {
    padding: spacing.screenPadding,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.label,
    color: palette.textMuted,
    marginTop: spacing.sm,
    marginBottom: 6,
  },
  card: {
    padding: spacing.lg,
    borderRadius: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: palette.textPrimary,
    marginTop: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.3)',
    fontSize: 16,
  },
  meta: {
    ...typography.body,
    color: palette.textSecondary,
    textTransform: 'capitalize',
    marginBottom: spacing.sm,
  },
  reconnectButton: {
    marginTop: spacing.lg,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  chipLabel: {
    ...typography.caption,
    color: palette.textSecondary,
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  cardInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardLabel: {
    ...typography.body,
    color: palette.textPrimary,
    flex: 1,
    fontSize: 16,
  },
  moveRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  moveAction: {
    color: palette.textSecondary,
    fontSize: 20,
    paddingHorizontal: 6,
  },
  reset: {
    ...typography.caption,
    marginTop: spacing.md,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  toggleLabel: {
    ...typography.body,
    color: palette.textPrimary,
  },
  devHint: {
    ...typography.caption,
    color: palette.textSecondary,
    marginBottom: spacing.sm,
  },
  devSubheading: {
    ...typography.label,
    color: palette.textMuted,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
});