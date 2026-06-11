import { LiquidGlassView } from '@callstack/liquid-glass';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { PowerFlowBar } from '../components/gauges/PowerFlowBar';
import { ScreenFrame } from '../components/ui/ScreenFrame';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import { useOrientation } from '../hooks/useOrientation';
import { useVehicleStore } from '../store/useVehicleStore';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

function StatCard({
  label,
  value,
  accent,
  compact = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
  compact?: boolean;
}) {
  return (
    <LiquidGlassView
      style={[styles.statCard, compact && styles.statCardCompact]}
      effect="regular"
      tintColor="#0A0E17">
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[
          styles.value,
          accent && { color: palette.accel },
        ]}>
        {value}
      </Text>
    </LiquidGlassView>
  );
}

export function EnergyScreen() {
  const { isLandscape } = useOrientation();
  const vehicle = useVehicleStore(
    useShallow(state => ({
      rearPowerKw: state.rearPowerKw,
      frontPowerKw: state.frontPowerKw,
      regenPowerLimitKw: state.regenPowerLimitKw,
      dischargePowerLimitKw: state.dischargePowerLimitKw,
      totalDischargeKwh: state.totalDischargeKwh,
      totalChargeKwh: state.totalChargeKwh,
      batteryVoltage: state.batteryVoltage,
      batteryCurrent: state.batteryCurrent,
    })),
  );
  const totalPower = vehicle.rearPowerKw + vehicle.frontPowerKw;

  const stats = (
    <View style={[styles.grid, isLandscape && styles.gridLandscape]}>
      <StatCard
        label="Regen Limit"
        value={`${vehicle.regenPowerLimitKw.toFixed(1)} kW`}
        compact={isLandscape}
      />
      <StatCard
        label="Discharge Limit"
        value={`${vehicle.dischargePowerLimitKw.toFixed(1)} kW`}
        compact={isLandscape}
      />
      <StatCard
        label="Total Discharge"
        value={`${vehicle.totalDischargeKwh.toFixed(1)} kWh`}
        compact={isLandscape}
      />
      <StatCard
        label="Total Charge"
        value={`${vehicle.totalChargeKwh.toFixed(1)} kWh`}
        accent
        compact={isLandscape}
      />
      <StatCard
        label="Battery Voltage"
        value={`${vehicle.batteryVoltage.toFixed(1)} V`}
        compact={isLandscape}
      />
      <StatCard
        label="Battery Current"
        value={`${vehicle.batteryCurrent.toFixed(1)} A`}
        compact={isLandscape}
      />
    </View>
  );

  const flowCard = (
    <LiquidGlassView style={styles.flowCard} effect="regular" tintColor="#0A0E17">
      <PowerFlowBar
        powerKw={totalPower}
        maxKw={vehicle.dischargePowerLimitKw}
        minKw={vehicle.regenPowerLimitKw}
      />

      <View style={styles.splitRow}>
        <View style={styles.splitItem}>
          <Text style={styles.splitLabel}>Rear</Text>
          <Text style={styles.splitValue}>
            {vehicle.rearPowerKw.toFixed(1)} kW
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.splitItem}>
          <Text style={styles.splitLabel}>Front</Text>
          <Text style={styles.splitValue}>
            {vehicle.frontPowerKw.toFixed(1)} kW
          </Text>
        </View>
      </View>
    </LiquidGlassView>
  );

  return (
    <ScreenFrame>
      <ScreenScrollView
        contentContainerStyle={[
          styles.scroll,
          isLandscape && styles.scrollLandscape,
        ]}>
          <Text style={styles.title}>ENERGY</Text>
          <Text style={styles.subtitle}>Real-time power flow</Text>

          {isLandscape ? (
            <View style={styles.landscapeBody}>
              <View style={styles.landscapeLeft}>{flowCard}</View>
              <View style={styles.landscapeRight}>{stats}</View>
            </View>
          ) : (
            <>
              {flowCard}
              {stats}
            </>
          )}
      </ScreenScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.lg,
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
  },
  flowCard: {
    padding: spacing.lg,
    borderRadius: 20,
  },
  splitRow: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  splitItem: {
    flex: 1,
    alignItems: 'center',
  },
  splitLabel: {
    ...typography.label,
    color: palette.textMuted,
    fontSize: 12,
  },
  splitValue: {
    ...typography.value,
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 42,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: spacing.sm,
  },
  scrollLandscape: {
    gap: spacing.md,
  },
  landscapeBody: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'flex-start',
  },
  landscapeLeft: {
    flex: 1.1,
    minWidth: 0,
  },
  landscapeRight: {
    flex: 1.4,
    minWidth: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gridLandscape: {
    gap: spacing.sm,
  },
  statCard: {
    width: '47%',
    padding: spacing.md,
    borderRadius: 18,
  },
  statCardCompact: {
    width: '48%',
    padding: spacing.sm + 2,
    borderRadius: 16,
  },
  label: {
    ...typography.label,
    color: palette.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '600',
    color: palette.textPrimary,
  },
});