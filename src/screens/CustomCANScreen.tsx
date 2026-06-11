import {LiquidGlassView} from '@callstack/liquid-glass';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useState} from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import {SafeAreaView} from 'react-native-safe-area-context';
import {CustomMessageCard} from '../components/can/CustomMessageCard';
import {ImportExportBar} from '../components/can/ImportExportBar';
import {SignalListItem} from '../components/can/SignalListItem';
import {ConnectionDot} from '../components/ui/ConnectionDot';
import {GlowButton} from '../components/ui/GlowButton';
import {GridBackground} from '../components/ui/GridBackground';
import {useToast} from '../components/ui/Toast';
import {
  exportCustomMessagesAsJSON,
  exportFullRegistryAsCustomJSON,
} from '../can/coreExporter';
import {makeSignalKey} from '../can/types';
import type {CustomMessageDef} from '../can/types';
import {formatValidationError} from '../can/validation/customMessageSchema';
import type {SettingsStackParamList} from '../navigation/SettingsNavigator';
import {canService} from '../services/CanService';
import {customCANService} from '../services/CustomCANService';
import {useSettingsStore} from '../store/useSettingsStore';
import {useAllCustomSignals, useVehicleStore} from '../store/useVehicleStore';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import {exportJSONFile, pickJSONFile} from '../utils/fileHelpers';

export function CustomCANScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
  const messages = useSettingsStore(state => state.customCANMessages);
  const monitoredCount = useSettingsStore(
    state => state.monitoredSignalKeys.length,
  );
  const status = useVehicleStore(state => state.connectionStatus);
  const liveSignals = useAllCustomSignals();
  const {showToast} = useToast();

  const [loading, setLoading] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<CustomMessageDef | null>(
    null,
  );

  const totalSignals = messages.reduce(
    (count, message) => count + message.signals.length,
    0,
  );

  const handleImport = async () => {
    setLoading(true);
    try {
      const picked = await pickJSONFile();
      if (!picked) {
        return;
      }

      const result = await customCANService.importFromJSON(picked.json);
      canService.resubscribe();

      const warningText =
        result.warnings.length > 0 ? ` ${result.warnings.length} warnings.` : '';
      showToast(
        `Imported ${result.newMessageCount} messages • ${result.newSignalCount} signals.${warningText}`,
      );
    } catch (error) {
      showToast(formatValidationError(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCustom = async () => {
    try {
      const payload = exportCustomMessagesAsJSON(messages);
      await exportJSONFile(payload, 'voltsentinel-custom-export.json');
      showToast('Custom set exported');
    } catch (error) {
      showToast(formatValidationError(error), 'error');
    }
  };

  const handleExportFull = async () => {
    try {
      const payload = exportFullRegistryAsCustomJSON();
      await exportJSONFile(payload, 'voltsentinel-full-registry.json');
      showToast('Full registry exported');
    } catch (error) {
      showToast(formatValidationError(error), 'error');
    }
  };

  const confirmRemove = (message: CustomMessageDef) => {
    Alert.alert(
      'Remove message',
      `Remove 0x${message.id.toString(16).toUpperCase()} (${message.name})?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            customCANService.removeMessage(message.id);
            canService.resubscribe();
            showToast('Message removed');
          },
        },
      ],
    );
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset all custom messages',
      'This removes all imported custom CAN definitions.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            customCANService.resetAll();
            canService.resubscribe();
            showToast('Custom CAN messages reset');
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
          <View style={styles.header}>
            <Text style={styles.title}>CAN MESSAGES</Text>
            <ConnectionDot status={status} />
          </View>
          <Text style={styles.subtitle}>
            Import signal definitions here. Pin only the signals you need from
            the browser to keep Status fast.
          </Text>

          <ImportExportBar
            onImport={handleImport}
            onExportCustom={handleExportCustom}
            onExportFull={handleExportFull}
            loading={loading}
          />

          <Text style={styles.sectionTitle}>Loaded Messages</Text>
          {messages.length === 0 ? (
            <LiquidGlassView style={styles.emptyCard} mode="regular" tintColor="#0A0E17">
              <Text style={styles.emptyText}>
                No custom messages loaded. Import a JSON pack to extend your
                signals.
              </Text>
            </LiquidGlassView>
          ) : (
            messages.map(message => (
              <CustomMessageCard
                key={message.id}
                message={message}
                onToggleEnabled={enabled =>
                  customCANService.toggleMessageEnabled(message.id, enabled)
                }
                onViewSignals={() => setSelectedMessage(message)}
                onRemove={() => confirmRemove(message)}
              />
            ))
          )}

          <Text style={styles.sectionTitle}>Signal Browser</Text>
          <LiquidGlassView style={styles.browserCard} mode="regular" tintColor="#0A0E17">
            <Text style={styles.browserText}>
              {totalSignals > 0
                ? `${totalSignals} signals loaded · ${monitoredCount} pinned to Status`
                : 'After importing, search and pin only the signals you care about.'}
            </Text>
            <GlowButton
              title="BROWSE & PIN SIGNALS"
              onPress={() => navigation.navigate('SignalBrowser')}
              style={styles.browserButton}
            />
          </LiquidGlassView>

          <Pressable onPress={confirmReset}>
            <Text style={styles.reset}>Reset All Custom</Text>
          </Pressable>
        </ScreenScrollView>
      </SafeAreaView>

      <Modal visible={selectedMessage !== null} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <LiquidGlassView style={styles.modalSheet} mode="prominent" tintColor="#0A0E17">
            <Text style={styles.modalTitle}>
              {selectedMessage
                ? `0x${selectedMessage.id.toString(16).toUpperCase()} · ${selectedMessage.name}`
                : ''}
            </Text>
            <ScrollView>
              {selectedMessage?.signals.map(signal => {
                const key = makeSignalKey(selectedMessage.name, signal.name);
                return (
                  <SignalListItem
                    key={key}
                    signalKey={key}
                    signalName={signal.name}
                    messageName={selectedMessage.name}
                    unit={signal.unit}
                    liveValue={liveSignals[key]}
                    definition={signal}
                  />
                );
              })}
            </ScrollView>
            <Pressable onPress={() => setSelectedMessage(null)}>
              <Text style={styles.reset}>Close</Text>
            </Pressable>
          </LiquidGlassView>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 22,
    fontWeight: '600',
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: -4,
  },
  sectionTitle: {
    ...typography.label,
    color: palette.textMuted,
    marginTop: spacing.sm,
  },
  emptyCard: {
    padding: spacing.lg,
    borderRadius: 20,
  },
  emptyText: {
    ...typography.body,
    color: palette.textSecondary,
  },
  browserCard: {
    padding: spacing.lg,
    borderRadius: 20,
    gap: spacing.md,
  },
  browserText: {
    ...typography.body,
    color: palette.textSecondary,
  },
  browserButton: {
    marginTop: spacing.xs,
  },
  reset: {
    ...typography.caption,
    color: '#FF6B6B',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalSheet: {
    maxHeight: '75%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
});