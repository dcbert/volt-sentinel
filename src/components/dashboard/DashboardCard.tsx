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
  compact?: boolean;
  width?: number;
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
  compact = false,
  width,
}: DashboardCardProps) {
  const selector = useMemo(() => buildCardSelector(config), [config]);
  const data = useVehicleStore(
    useShallow(selector as (state: VehicleState) => Record<string, unknown>),
  );
  const units = useSettingsStore(state => state.units);

  const content = getCardContent(config, data, units, compact);
  if (!content) return null;

  return (
    <LiquidGlassView
      style={[
        styles.card,
        compact && styles.cardCompact,
        width != null && {width, minWidth: width, flexGrow: 0},
      ]}
      effect="regular"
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
  compact = false,
) {
  const valueStyle = compact ? styles.bigValueCompact : styles.bigValue;
  const labelStyle = compact ? styles.labelCompact : styles.label;
  const gearStyle = compact ? styles.gearCompact : styles.gear;
  const metaStyle = compact ? styles.metaCompact : styles.meta;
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
            <Text style={labelStyle}>STATE OF CHARGE</Text>
            <Text style={valueStyle}>
              {(data.socUi as number).toFixed(1)}%
            </Text>
            {!compact ? (
              <Text style={metaStyle}>
                {(data.socMin as number).toFixed(0)}–
                {(data.socMax as number).toFixed(0)}% band
              </Text>
            ) : null}
          </View>
          <BatteryRing
            soc={data.socUi as number}
            size={compact ? 42 : 58}
            strokeWidth={compact ? 5 : 6}
          />
        </View>
      );

    case 'range':
      return (
        <View>
          <Text style={labelStyle}>ESTIMATED RANGE</Text>
          <Text style={valueStyle}>
            {units === 'metric'
              ? `${(data.estimatedRangeKm as number).toFixed(0)} km`
              : `${(data.estimatedRangeMi as number).toFixed(0)} mi`}
          </Text>
        </View>
      );

    case 'rearTorque':
      return (
        <View>
          <Text style={labelStyle}>REAR TORQUE</Text>
          <Text style={valueStyle}>
            {(data.rearTorqueActual as number).toFixed(0)} Nm
          </Text>
        </View>
      );

    case 'frontTorque':
      return (
        <View>
          <Text style={labelStyle}>FRONT TORQUE</Text>
          <Text style={valueStyle}>
            {(data.frontTorqueActual as number).toFixed(0)} Nm
          </Text>
        </View>
      );

    case 'batteryTemp':
      return (
        <View>
          <Text style={labelStyle}>BATTERY TEMP</Text>
          <Text style={valueStyle}>
            {(data.batteryTempC as number).toFixed(1)}°C
          </Text>
        </View>
      );

    case 'ambientTemp':
      return (
        <View>
          <Text style={labelStyle}>AMBIENT TEMP</Text>
          <Text style={valueStyle}>
            {(data.ambientTempC as number).toFixed(1)}°C
          </Text>
        </View>
      );

    case 'gear':
      return (
        <View>
          <Text style={labelStyle}>GEAR</Text>
          <Text style={gearStyle}>{data.gear as string}</Text>
          {!compact ? (
            <Text style={metaStyle}>{data.driveState as string}</Text>
          ) : null}
        </View>
      );

    case 'odometer':
      return (
        <View>
          <Text style={labelStyle}>ODOMETER</Text>
          <Text style={valueStyle}>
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
  cardCompact: {
    padding: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: 16,
  },
  labelCompact: {
    ...typography.label,
    color: palette.textMuted,
    fontSize: 9,
    letterSpacing: 0.4,
    marginBottom: 1,
  },
  bigValueCompact: {
    fontSize: 18,
    fontWeight: '700',
    color: palette.textPrimary,
    includeFontPadding: false,
    marginTop: 0,
  },
  gearCompact: {
    fontSize: 28,
    fontWeight: '300',
    color: palette.textPrimary,
    letterSpacing: 4,
    marginTop: -2,
  },
  metaCompact: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 2,
    fontSize: 10,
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