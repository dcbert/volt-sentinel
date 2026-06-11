import { LiquidGlassView } from '@callstack/liquid-glass';
import { useNavigation } from '@react-navigation/native';
import { formatDistanceToNow } from 'date-fns';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MonitoredSignalRow } from '../components/can/MonitoredSignalRow';
import { ScreenFrame } from '../components/ui/ScreenFrame';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import { useOrientation } from '../hooks/useOrientation';
import { openSignalBrowser } from '../navigation/navigationHelpers';
import {
  findCustomSignalByKey,
  useSettingsStore,
} from '../store/useSettingsStore';
import { useVehicleStore } from '../store/useVehicleStore';
import { useShallow } from 'zustand/react/shallow';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useTheme } from '../theme/useTheme';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function VehicleStatusScreen() {
  const navigation = useNavigation();
  const { accent } = useTheme();
  const { isLandscape } = useOrientation();
  const vehicle = useVehicleStore(
    useShallow(state => ({
      lastUpdate: state.lastUpdate,
      driveState: state.driveState,
      gear: state.gear,
      pedalPosition: state.pedalPosition,
      brakePedal: state.brakePedal,
      coolantTempPowertrainC: state.coolantTempPowertrainC,
      ambientTempC: state.ambientTempC,
      batteryTempC: state.batteryTempC,
      rearTorqueRequest: state.rearTorqueRequest,
      rearTorqueActual: state.rearTorqueActual,
      frontTorqueActual: state.frontTorqueActual,
      socMin: state.socMin,
      socAvg: state.socAvg,
      socMax: state.socMax,
      odometerKm: state.odometerKm,
    })),
  );
  const customMessages = useSettingsStore(state => state.customCANMessages);
  const monitoredSignalKeys = useSettingsStore(
    state => state.monitoredSignalKeys,
  );

  const lastUpdate = vehicle.lastUpdate
    ? formatDistanceToNow(vehicle.lastUpdate, { addSuffix: true })
    : 'Never';

  const monitoredItems = useMemo(
    () =>
      monitoredSignalKeys
        .map(key => {
          const match = findCustomSignalByKey(key, customMessages);
          if (!match) {
            return null;
          }
          return {
            key,
            signal: match.signal,
            message: match.message,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [customMessages, monitoredSignalKeys],
  );

  const totalCustomSignals = useMemo(
    () =>
      customMessages.reduce(
        (count, message) => count + message.signals.length,
        0,
      ),
    [customMessages],
  );

  return (
    <ScreenFrame>
      <ScreenScrollView
        contentContainerStyle={[
          styles.scroll,
          isLandscape && styles.scrollLandscape,
        ]}>
          <Text style={styles.title}>VEHICLE STATUS</Text>
          <Text style={styles.subtitle}>Updated {lastUpdate}</Text>

          <View style={[styles.cardGrid, isLandscape && styles.cardGridLandscape]}>
            <LiquidGlassView
              style={[styles.card, isLandscape && styles.cardLandscape]}
              mode="regular"
              tintColor="#0A0E17">
              <Row label="Drive State" value={vehicle.driveState} />
              <Row label="Gear" value={vehicle.gear} />
              <Row label="Pedal Position" value={`${vehicle.pedalPosition.toFixed(0)}%`} />
              <Row label="Brake Pedal" value={vehicle.brakePedal ? 'Pressed' : 'Released'} />
            </LiquidGlassView>

            <LiquidGlassView
              style={[styles.card, isLandscape && styles.cardLandscape]}
              mode="regular"
              tintColor="#0A0E17">
              <Row label="Coolant (Powertrain)" value={`${vehicle.coolantTempPowertrainC.toFixed(1)}°C`} />
              <Row label="Ambient Temperature" value={`${vehicle.ambientTempC.toFixed(1)}°C`} />
              <Row label="Battery Temperature" value={`${vehicle.batteryTempC.toFixed(1)}°C`} />
            </LiquidGlassView>

            <LiquidGlassView
              style={[styles.card, isLandscape && styles.cardLandscape]}
              mode="regular"
              tintColor="#0A0E17">
              <Row label="Rear Torque Request" value={`${vehicle.rearTorqueRequest.toFixed(0)} Nm`} />
              <Row label="Rear Torque Actual" value={`${vehicle.rearTorqueActual.toFixed(0)} Nm`} />
              <Row label="Front Torque Actual" value={`${vehicle.frontTorqueActual.toFixed(0)} Nm`} />
            </LiquidGlassView>

            <LiquidGlassView
              style={[styles.card, isLandscape && styles.cardLandscape]}
              mode="regular"
              tintColor="#0A0E17">
              <Row label="SOC Min" value={`${vehicle.socMin.toFixed(1)}%`} />
              <Row label="SOC Average" value={`${vehicle.socAvg.toFixed(1)}%`} />
              <Row label="SOC Max" value={`${vehicle.socMax.toFixed(1)}%`} />
              <Row label="Odometer" value={`${vehicle.odometerKm.toFixed(1)} km`} />
            </LiquidGlassView>
          </View>

          <View style={styles.customHeader}>
            <View style={styles.customHeaderText}>
              <Text style={styles.sectionTitle}>Pinned Signals</Text>
              <Text style={styles.sectionMeta}>
                {monitoredItems.length} shown
                {totalCustomSignals > 0
                  ? ` · ${totalCustomSignals} available`
                  : ''}
              </Text>
            </View>
            <Pressable
              onPress={() => openSignalBrowser(navigation)}
              hitSlop={8}>
              <Text style={[styles.manageAction, { color: accent.primary }]}>
                Manage
              </Text>
            </Pressable>
          </View>

          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            {customMessages.length === 0 ? (
              <Text style={styles.emptyText}>
                No custom messages loaded. Import a pack in Settings → CAN
                Messages, then pin the signals you want to monitor here.
              </Text>
            ) : monitoredItems.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  You have {totalCustomSignals} signals available, but none are
                  pinned yet. Pin only what you need to keep the app fast.
                </Text>
                <Pressable onPress={() => openSignalBrowser(navigation)}>
                  <Text style={[styles.emptyAction, { color: accent.primary }]}>
                    Browse & pin signals
                  </Text>
                </Pressable>
              </View>
            ) : (
              monitoredItems.map(item => (
                <MonitoredSignalRow
                  key={item.key}
                  signalKey={item.key}
                  signalName={item.signal.name}
                  messageName={item.message.name}
                  unit={item.signal.unit}
                  definition={item.signal}
                />
              ))
            )}
          </LiquidGlassView>
      </ScreenScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.md,
  },
  scrollLandscape: {
    gap: spacing.sm,
  },
  cardGrid: {
    gap: spacing.md,
  },
  cardGridLandscape: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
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
    marginTop: -6,
    marginBottom: spacing.md,
    textTransform: 'capitalize',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  customHeaderText: {
    flex: 1,
  },
  sectionTitle: {
    ...typography.label,
    color: palette.textMuted,
  },
  sectionMeta: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 4,
  },
  manageAction: {
    ...typography.caption,
    fontWeight: '700',
  },
  card: {
    padding: spacing.lg,
    borderRadius: 20,
    gap: 2,
    flexGrow: 1,
    minWidth: '100%',
  },
  cardLandscape: {
    minWidth: '48%',
    maxWidth: '49%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  rowLabel: {
    ...typography.body,
    color: palette.textSecondary,
    fontSize: 15,
  },
  rowValue: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 15,
    textTransform: 'capitalize',
  },
  emptyState: {
    gap: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: palette.textSecondary,
    paddingVertical: spacing.sm,
  },
  emptyAction: {
    ...typography.caption,
    fontWeight: '700',
  },
});