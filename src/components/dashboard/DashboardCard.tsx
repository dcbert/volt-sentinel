import { LiquidGlassView } from '@callstack/liquid-glass';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DashboardCardId } from '../../config/dashboardLayout';
import type { DashboardCardConfig } from '../../can/types';
import { useSettingsStore } from '../../store/useSettingsStore';
import {
  getCoreSignalUnit,
  getCoreSignalValue,
  useVehicleStore,
  type VehicleState,
} from '../../store/useVehicleStore';
import { palette } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { BatteryRing } from '../gauges/BatteryRing';
import { GenericMetricCard } from './GenericMetricCard';
import { useShallow } from 'zustand/react/shallow';

interface DashboardCardProps {
  config: DashboardCardConfig;
}

function buildCardSelector(config: DashboardCardConfig) {
  if (config.type === 'custom-metric' && config.signalKey) {
    const signalKey = config.signalKey;
    return (state: VehicleState) => ({
      customSignal: state.customSignals[signalKey],
      coreValue: getCoreSignalValue(state, signalKey),
    });
  }

  const cardId = config.id as DashboardCardId;
  return (state: VehicleState) => {
    switch (cardId) {
      case 'soc':
        return {
          socUi: state.socUi,
          socMin: state.socMin,
          socMax: state.socMax,
        };
      case 'range':
        return {
          estimatedRangeKm: state.estimatedRangeKm,
          estimatedRangeMi: state.estimatedRangeMi,
        };
      case 'rearTorque':
        return {rearTorqueActual: state.rearTorqueActual};
      case 'frontTorque':
        return {frontTorqueActual: state.frontTorqueActual};
      case 'batteryTemp':
        return {batteryTempC: state.batteryTempC};
      case 'ambientTemp':
        return {ambientTempC: state.ambientTempC};
      case 'gear':
        return {gear: state.gear, driveState: state.driveState};
      case 'odometer':
        return {odometerKm: state.odometerKm};
      default:
        return {};
    }
  };
}

export const DashboardCard = React.memo(function DashboardCard({
  config,
}: DashboardCardProps) {
  const selector = useMemo(
    () => buildCardSelector(config),
    [config.id, config.type, config.signalKey],
  );
  const data = useVehicleStore(useShallow(selector));
  const units = useSettingsStore(state => state.units);

  const content = getCardContent(config, data, units);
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
});

function getCardContent(
  config: DashboardCardConfig,
  data: Record<string, unknown>,
  units: 'metric' | 'imperial',
) {
  if (config.type === 'custom-metric' && config.signalKey) {
    const customSignal = data.customSignal as
      | {value?: number | string; unit?: string; precision?: number}
      | undefined;
    const coreValue = data.coreValue as number | string | undefined;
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
            <Text style={styles.bigValue}>
              {(data.socUi as number).toFixed(1)}%
            </Text>
            <Text style={styles.meta}>
              {(data.socMin as number).toFixed(0)}–
              {(data.socMax as number).toFixed(0)}% band
            </Text>
          </View>
          <BatteryRing soc={data.socUi as number} size={58} strokeWidth={6} />
        </View>
      );

    case 'range':
      return (
        <View>
          <Text style={styles.label}>ESTIMATED RANGE</Text>
          <Text style={styles.bigValue}>
            {units === 'metric'
              ? `${(data.estimatedRangeKm as number).toFixed(0)} km`
              : `${(data.estimatedRangeMi as number).toFixed(0)} mi`}
          </Text>
        </View>
      );

    case 'rearTorque':
      return (
        <View>
          <Text style={styles.label}>REAR TORQUE</Text>
          <Text style={styles.bigValue}>
            {(data.rearTorqueActual as number).toFixed(0)} Nm
          </Text>
        </View>
      );

    case 'frontTorque':
      return (
        <View>
          <Text style={styles.label}>FRONT TORQUE</Text>
          <Text style={styles.bigValue}>
            {(data.frontTorqueActual as number).toFixed(0)} Nm
          </Text>
        </View>
      );

    case 'batteryTemp':
      return (
        <View>
          <Text style={styles.label}>BATTERY TEMP</Text>
          <Text style={styles.bigValue}>
            {(data.batteryTempC as number).toFixed(1)}°C
          </Text>
        </View>
      );

    case 'ambientTemp':
      return (
        <View>
          <Text style={styles.label}>AMBIENT TEMP</Text>
          <Text style={styles.bigValue}>
            {(data.ambientTempC as number).toFixed(1)}°C
          </Text>
        </View>
      );

    case 'gear':
      return (
        <View>
          <Text style={styles.label}>GEAR</Text>
          <Text style={styles.gear}>{data.gear as string}</Text>
          <Text style={styles.meta}>{data.driveState as string}</Text>
        </View>
      );

    case 'odometer':
      return (
        <View>
          <Text style={styles.label}>ODOMETER</Text>
          <Text style={styles.bigValue}>
            {units === 'metric'
              ? `${(data.odometerKm as number).toFixed(1)} km`
              : `${((data.odometerKm as number) * 0.621371).toFixed(1)} mi`}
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