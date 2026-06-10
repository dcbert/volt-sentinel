import { LiquidGlassView } from '@callstack/liquid-glass';
import { formatDistanceToNow } from 'date-fns';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SignalListItem } from '../components/can/SignalListItem';
import { GridBackground } from '../components/ui/GridBackground';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import { makeSignalKey } from '../can/types';
import { useSettingsStore } from '../store/useSettingsStore';
import { useVehicleStore } from '../store/useVehicleStore';
import { useShallow } from 'zustand/react/shallow';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function VehicleStatusScreen() {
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
      customSignals: state.customSignals,
    })),
  );
  const customMessages = useSettingsStore(state => state.customCANMessages);
  const liveSignals = vehicle.customSignals;
  const lastUpdate = vehicle.lastUpdate
    ? formatDistanceToNow(vehicle.lastUpdate, { addSuffix: true })
    : 'Never';

  const customExplorerItems = useMemo(
    () =>
      customMessages.flatMap(message =>
        message.signals.map(signal => {
          const key = makeSignalKey(message.name, signal.name);
          return {
            key,
            signal,
            message,
            liveValue: liveSignals[key],
          };
        }),
      ),
    [customMessages, liveSignals],
  );

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>VEHICLE STATUS</Text>
          <Text style={styles.subtitle}>Updated {lastUpdate}</Text>

          {/* Drive & Controls */}
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Row label="Drive State" value={vehicle.driveState} />
            <Row label="Gear" value={vehicle.gear} />
            <Row label="Pedal Position" value={`${vehicle.pedalPosition.toFixed(0)}%`} />
            <Row label="Brake Pedal" value={vehicle.brakePedal ? 'Pressed' : 'Released'} />
          </LiquidGlassView>

          {/* Temperatures */}
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Row label="Coolant (Powertrain)" value={`${vehicle.coolantTempPowertrainC.toFixed(1)}°C`} />
            <Row label="Ambient Temperature" value={`${vehicle.ambientTempC.toFixed(1)}°C`} />
            <Row label="Battery Temperature" value={`${vehicle.batteryTempC.toFixed(1)}°C`} />
          </LiquidGlassView>

          {/* Torque */}
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Row label="Rear Torque Request" value={`${vehicle.rearTorqueRequest.toFixed(0)} Nm`} />
            <Row label="Rear Torque Actual" value={`${vehicle.rearTorqueActual.toFixed(0)} Nm`} />
            <Row label="Front Torque Actual" value={`${vehicle.frontTorqueActual.toFixed(0)} Nm`} />
          </LiquidGlassView>

          {/* Battery & Odometer */}
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            <Row label="SOC Min" value={`${vehicle.socMin.toFixed(1)}%`} />
            <Row label="SOC Average" value={`${vehicle.socAvg.toFixed(1)}%`} />
            <Row label="SOC Max" value={`${vehicle.socMax.toFixed(1)}%`} />
            <Row label="Odometer" value={`${vehicle.odometerKm.toFixed(1)} km`} />
          </LiquidGlassView>

          {/* Custom Signals */}
          <Text style={styles.sectionTitle}>Additional / Custom Signals</Text>
          <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
            {customExplorerItems.length === 0 ? (
              <Text style={styles.emptyText}>
                No custom messages loaded. Import a pack in Settings → CAN
                Messages to extend your data.
              </Text>
            ) : (
              customExplorerItems.map(item => (
                <SignalListItem
                  key={item.key}
                  signalKey={item.key}
                  signalName={item.signal.name}
                  messageName={item.message.name}
                  unit={item.signal.unit}
                  liveValue={item.liveValue}
                  definition={item.signal}
                />
              ))
            )}
          </LiquidGlassView>
        </ScreenScrollView>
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
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: -6,
    marginBottom: spacing.md,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    ...typography.label,
    color: palette.textMuted,
    marginTop: spacing.sm,
  },
  card: {
    padding: spacing.lg,
    borderRadius: 20,
    gap: 2,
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
  emptyText: {
    ...typography.body,
    color: palette.textSecondary,
    paddingVertical: spacing.sm,
  },
});