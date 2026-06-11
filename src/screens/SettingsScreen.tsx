import { LiquidGlassView } from '@callstack/liquid-glass';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SignalPickerModal } from '../components/can/SignalPickerModal';
import { ExportFormatSheet } from '../components/logging/ExportFormatSheet';
import { LogSessionCard } from '../components/logging/LogSessionCard';
import { LoggingStatusCard } from '../components/logging/LoggingStatusCard';
import { SessionDetailSheet } from '../components/logging/SessionDetailSheet';
import { GlowButton } from '../components/ui/GlowButton';
import { useToast } from '../components/ui/Toast';
import { GridBackground } from '../components/ui/GridBackground';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import {
  getCardLabel,
} from '../config/dashboardLayout';
import type { ExportFormat, LogSessionMetadata } from '../config/logging';
import type { SettingsStackParamList } from '../navigation/SettingsNavigator';
import { canService } from '../services/CanService';
import { loggingService } from '../services/LoggingService';
import { mockCanService } from '../services/MockCanService';
import { useLoggingStore } from '../store/useLoggingStore';
import {
  createCustomDashboardCard,
  getMockServerHost,
  useSettingsStore,
} from '../store/useSettingsStore';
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
  const navigation =
    useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
  const settings = useSettingsStore();
  const pastSessions = useLoggingStore(state => state.pastSessions);
  const loadPastSessions = useLoggingStore(state => state.loadPastSessions);
  const deleteSession = useLoggingStore(state => state.deleteSession);
  const deleteAllSessions = useLoggingStore(state => state.deleteAllSessions);
  const status = useVehicleStore(state => state.connectionStatus);
  const { accent } = useTheme();
  const { showToast } = useToast();

  const [host, setHost] = useState(settings.connection.host);
  const [port, setPort] = useState(String(settings.connection.port));
  const [reconnecting, setReconnecting] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedSession, setSelectedSession] =
    useState<LogSessionMetadata | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [exportVisible, setExportVisible] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void loadPastSessions();
  }, [loadPastSessions]);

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

  const handleExport = async (format: ExportFormat) => {
    if (!selectedSession) {
      return;
    }
    setExporting(true);
    try {
      const path = await loggingService.exportSession(
        selectedSession.sessionId,
        format,
      );
      await loggingService.shareExportedFile(path, format);
      showToast(`Exported as ${format.toUpperCase()}`, 'success');
      setExportVisible(false);
    } catch (error) {
      console.warn('Export failed', error);
      showToast('Export failed. Try JSONL export.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteSession = async () => {
    if (!selectedSession) {
      return;
    }
    setDeleting(true);
    try {
      await deleteSession(selectedSession.sessionId);
      showToast('Session deleted', 'success');
      setDetailVisible(false);
      setSelectedSession(null);
    } catch (error) {
      console.warn('Delete failed', error);
      showToast('Could not delete session', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const confirmDeleteAll = () => {
    Alert.alert(
      'Delete All Logs',
      'This permanently removes every saved CAN log session.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAllSessions();
              showToast('All logs deleted', 'success');
            } catch (error) {
              console.warn('Delete all failed', error);
              showToast('Could not delete logs', 'error');
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenScrollView contentContainerStyle={styles.scroll}>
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

          {/* CAN Messages */}
          <SectionTitle>CAN Messages</SectionTitle>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Text style={styles.meta}>
              Import custom signal definitions from JSON packs.
            </Text>
            <GlowButton
              title="MANAGE CAN MESSAGES"
              onPress={() => navigation.navigate('CustomCAN')}
              style={styles.canButton}
            />
          </LiquidGlassView>

          <SectionTitle>Status Signals</SectionTitle>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Text style={styles.meta}>
              {settings.monitoredSignalKeys.length > 0
                ? `${settings.monitoredSignalKeys.length} signals pinned to Status. Search your pack and add only what you need.`
                : 'Pin only the signals you want on the Status tab to keep the app fast.'}
            </Text>
            <GlowButton
              title="BROWSE & PIN SIGNALS"
              onPress={() => navigation.navigate('SignalBrowser')}
              style={styles.canButton}
            />
          </LiquidGlassView>

          {/* Dashboard Layout */}
          <SectionTitle>Dashboard Layout</SectionTitle>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            {[...settings.dashboardCards]
              .sort((a, b) => a.order - b.order)
              .map(card => (
                <View key={card.id} style={styles.cardRow}>
                  <View style={styles.cardTextBlock}>
                    <Text style={styles.cardLabel} numberOfLines={2}>
                      {getCardLabel(card)}
                    </Text>
                    {card.type === 'custom-metric' && card.signalKey ? (
                      <Text
                        style={styles.cardMeta}
                        numberOfLines={1}
                        ellipsizeMode="middle">
                        {card.signalKey}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.cardActions}>
                                        {card.type === 'custom-metric' ? (
                      <Pressable
                        onPress={() => settings.removeDashboardCard(card.id)}
                        hitSlop={8}>
                        <Text style={styles.removeAction}>✕</Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      onPress={() => settings.moveCard(card.id, 'up')}
                      hitSlop={8}>
                      <Text style={styles.moveAction}>↑</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => settings.moveCard(card.id, 'down')}
                      hitSlop={8}>
                      <Text style={styles.moveAction}>↓</Text>
                    </Pressable>

                  </View>

                  <View style={styles.switchWrap}>
                    <Switch
                      value={card.visible}
                      onValueChange={() =>
                        settings.toggleCardVisibility(card.id)
                      }
                      trackColor={{ false: '#333', true: accent.muted }}
                      thumbColor={card.visible ? accent.primary : '#888'}
                    />
                  </View>
                </View>
              ))}

            <Pressable onPress={() => setPickerVisible(true)}>
              <Text style={[styles.reset, { color: accent.primary }]}>
                ＋ Add Custom Signal Card
              </Text>
            </Pressable>

            <Pressable onPress={settings.resetDashboardLayout}>
              <Text style={[styles.reset, { color: accent.primary }]}>
                Reset layout
              </Text>
            </Pressable>
          </LiquidGlassView>

          <SignalPickerModal
            visible={pickerVisible}
            onClose={() => setPickerVisible(false)}
            onSelect={option => {
              settings.addOrUpdateDashboardCustomCard(
                createCustomDashboardCard(option.key, option.label, option.unit),
              );
            }}
          />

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

            <LoggingStatusCard />

            {pastSessions.length > 0 ? (
              <>
                <Text style={styles.pastSessionsTitle}>Past Sessions</Text>
                {pastSessions.map((session, index) => (
                  <LogSessionCard
                    key={session.sessionId}
                    session={session}
                    recent={index === 0}
                    onPress={() => {
                      setSelectedSession(session);
                      setDetailVisible(true);
                    }}
                  />
                ))}
                <Pressable onPress={confirmDeleteAll}>
                  <Text style={styles.deleteAll}>Delete all logs</Text>
                </Pressable>
              </>
            ) : null}
          </LiquidGlassView>
        </ScreenScrollView>

        <SessionDetailSheet
          visible={detailVisible}
          session={selectedSession}
          onClose={() => setDetailVisible(false)}
          onExport={() => {
            setDetailVisible(false);
            setExportVisible(true);
          }}
          onDelete={handleDeleteSession}
          deleting={deleting}
        />

        <ExportFormatSheet
          visible={exportVisible}
          sessionLabel={selectedSession?.sessionId}
          loading={exporting}
          onClose={() => setExportVisible(false)}
          onExport={handleExport}
        />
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
    paddingVertical: 14,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  cardTextBlock: {
    flex: 1,
    minWidth: 0,
    paddingRight: spacing.xs,
  },
  cardLabel: {
    ...typography.body,
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  cardMeta: {
    ...typography.caption,
    color: palette.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 2,
  },
  switchWrap: {
    flexShrink: 0,
    marginLeft: spacing.xs,
  },
  canButton: {
    marginTop: spacing.md,
  },
  removeAction: {
    color: '#FF6B6B',
    fontSize: 18,
    paddingHorizontal: 8,
    fontWeight: '600',
  },
  moveAction: {
    color: palette.textSecondary,
    fontSize: 20,
    paddingHorizontal: 8,
    fontWeight: '600',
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
  pastSessionsTitle: {
    ...typography.label,
    color: palette.textMuted,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  deleteAll: {
    ...typography.caption,
    color: '#FF6B6B',
    fontWeight: '700',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});