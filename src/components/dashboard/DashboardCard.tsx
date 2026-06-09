import { LiquidGlassView } from '@callstack/liquid-glass';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DashboardCardId } from '../../config/dashboardLayout';
import type { DashboardCardConfig } from '../../can/types';
import { useSettingsStore } from '../../store/useSettingsStore';
import {
  getCoreSignalUnit,
  getCoreSignalValue,
  useVehicleStore,
} from '../../store/useVehicleStore';
import { palette } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { BatteryRing } from '../gauges/BatteryRing';
import { GenericMetricCard } from './GenericMetricCard';

interface DashboardCardProps {
  config: DashboardCardConfig;
}

export function DashboardCard({ config }: DashboardCardProps) {
  const vehicle = useVehicleStore();
  const units = useSettingsStore(state => state.units);

  const content = getCardContent(config, vehicle, units);
  if (!content) return null;

  return (
    <LiquidGlassView
      style={styles.card}
      mode="regular"
      tintColor="#0A0E17"
    >
      {content}
    </LiquidGlassView>
  );
}

function getCardContent(
  config: DashboardCardConfig,
  vehicle: ReturnType<typeof useVehicleStore.getState>,
  units: 'metric' | 'imperial',
) {
  if (config.type === 'custom-metric' && config.signalKey) {
    const customSignal = vehicle.customSignals[config.signalKey];
    const coreValue = getCoreSignalValue(vehicle, config.signalKey);
    const value = customSignal?.value ?? coreValue;
    const unit =
      config.unitOverride ??
      customSignal?.unit ??
      getCoreSignalUnit(config.signalKey);

    return (
      <GenericMetricCard
        label={config.labelOverride ?? config.signalKey}
        value={value}
        unit={unit}
        precision={config.precision ?? customSignal?.precision ?? 1}
      />
    );
  }

  const cardId = config.id as DashboardCardId;

  switch (cardId) {
    case 'soc':
      return (
        <View style={styles.socContainer}>
          <View style={styles.socText}>
            <Text style={styles.label}>STATE OF CHARGE</Text>
            <Text style={styles.bigValue}>{vehicle.socUi.toFixed(1)}%</Text>
            <Text style={styles.meta}>
              {vehicle.socMin.toFixed(0)}–{vehicle.socMax.toFixed(0)}% band
            </Text>
          </View>
          <BatteryRing soc={vehicle.socUi} size={58} strokeWidth={6} />
        </View>
      );

    case 'range':
      return (
        <View>
          <Text style={styles.label}>ESTIMATED RANGE</Text>
          <Text style={styles.bigValue}>
            {units === 'metric'
              ? `${vehicle.estimatedRangeKm.toFixed(0)} km`
              : `${vehicle.estimatedRangeMi.toFixed(0)} mi`}
          </Text>
        </View>
      );

    case 'rearTorque':
      return (
        <View>
          <Text style={styles.label}>REAR TORQUE</Text>
          <Text style={styles.bigValue}>{vehicle.rearTorqueActual.toFixed(0)} Nm</Text>
        </View>
      );

    case 'frontTorque':
      return (
        <View>
          <Text style={styles.label}>FRONT TORQUE</Text>
          <Text style={styles.bigValue}>{vehicle.frontTorqueActual.toFixed(0)} Nm</Text>
        </View>
      );

    case 'batteryTemp':
      return (
        <View>
          <Text style={styles.label}>BATTERY TEMP</Text>
          <Text style={styles.bigValue}>{vehicle.batteryTempC.toFixed(1)}°C</Text>
        </View>
      );

    case 'ambientTemp':
      return (
        <View>
          <Text style={styles.label}>AMBIENT TEMP</Text>
          <Text style={styles.bigValue}>{vehicle.ambientTempC.toFixed(1)}°C</Text>
        </View>
      );

    case 'gear':
      return (
        <View>
          <Text style={styles.label}>GEAR</Text>
          <Text style={styles.gear}>{vehicle.gear}</Text>
          <Text style={styles.meta}>{vehicle.driveState}</Text>
        </View>
      );

    case 'odometer':
      return (
        <View>
          <Text style={styles.label}>ODOMETER</Text>
          <Text style={styles.bigValue}>
            {units === 'metric'
              ? `${vehicle.odometerKm.toFixed(1)} km`
              : `${(vehicle.odometerKm * 0.621371).toFixed(1)} mi`}
          </Text>
        </View>
      );

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '46%',
    padding: spacing.lg,
    paddingVertical: spacing.md + 4,
    borderRadius: 22,
  },
  socContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  socText: {
    flex: 1,
  },
  label: {
    ...typography.label,
    color: palette.textMuted,
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  bigValue: {
    fontSize: 26,
    fontWeight: '700',
    color: palette.textPrimary,
    includeFontPadding: false,
    marginTop: 2,
  },
  gear: {
    fontSize: 44,
    fontWeight: '300',
    color: palette.textPrimary,
    letterSpacing: 8,
    marginTop: -2,
  },
  meta: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 6,
    fontSize: 12,
  },
});