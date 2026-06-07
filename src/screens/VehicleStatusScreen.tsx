import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {formatDistanceToNow} from 'date-fns';
import {GlassCard} from '../components/ui/GlassCard';
import {GridBackground} from '../components/ui/GridBackground';
import {useVehicleStore} from '../store/useVehicleStore';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';

function Row({label, value}: {label: string; value: string}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function VehicleStatusScreen() {
  const vehicle = useVehicleStore();
  const lastUpdate = vehicle.lastUpdate
    ? formatDistanceToNow(vehicle.lastUpdate, {addSuffix: true})
    : 'Never';

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>VEHICLE STATUS</Text>
          <Text style={styles.subtitle}>Updated {lastUpdate}</Text>

          <GlassCard glow>
            <Row label="Drive State" value={vehicle.driveState} />
            <Row label="Gear" value={vehicle.gear} />
            <Row
              label="Pedal Position"
              value={`${vehicle.pedalPosition.toFixed(0)}%`}
            />
            <Row
              label="Brake Pedal"
              value={vehicle.brakePedal ? 'Pressed' : 'Released'}
            />
          </GlassCard>

          <GlassCard>
            <Row
              label="Coolant (Powertrain)"
              value={`${vehicle.coolantTempPowertrainC.toFixed(1)}°C`}
            />
            <Row
              label="Ambient"
              value={`${vehicle.ambientTempC.toFixed(1)}°C`}
            />
            <Row
              label="Battery"
              value={`${vehicle.batteryTempC.toFixed(1)}°C`}
            />
          </GlassCard>

          <GlassCard>
            <Row
              label="Rear Torque Req"
              value={`${vehicle.rearTorqueRequest.toFixed(0)} Nm`}
            />
            <Row
              label="Rear Torque Act"
              value={`${vehicle.rearTorqueActual.toFixed(0)} Nm`}
            />
            <Row
              label="Front Torque Act"
              value={`${vehicle.frontTorqueActual.toFixed(0)} Nm`}
            />
          </GlassCard>

          <GlassCard>
            <Row label="SOC Min" value={`${vehicle.socMin.toFixed(1)}%`} />
            <Row label="SOC Avg" value={`${vehicle.socAvg.toFixed(1)}%`} />
            <Row label="SOC Max" value={`${vehicle.socMax.toFixed(1)}%`} />
            <Row
              label="Odometer"
              value={`${vehicle.odometerKm.toFixed(1)} km`}
            />
          </GlassCard>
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
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: -4,
    marginBottom: spacing.sm,
    textTransform: 'capitalize',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.glassBorder,
  },
  rowLabel: {
    ...typography.body,
    color: palette.textSecondary,
  },
  rowValue: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});