import { LiquidGlassView } from '@callstack/liquid-glass';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { PowerFlowBar } from '../components/gauges/PowerFlowBar';
import { GridBackground } from '../components/ui/GridBackground';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import { useVehicleStore } from '../store/useVehicleStore';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <LiquidGlassView style={styles.statCard} mode="regular" tintColor="#0A0E17">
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

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>ENERGY</Text>
          <Text style={styles.subtitle}>Real-time power flow</Text>

          {/* Power Flow Section */}
          <LiquidGlassView style={styles.flowCard} mode="regular" tintColor="#0A0E17">
            <PowerFlowBar powerKw={totalPower} maxKw={vehicle.dischargePowerLimitKw} minKw={vehicle.regenPowerLimitKw} />

            <View style={styles.splitRow}>
              <View style={styles.splitItem}>
                <Text style={styles.splitLabel}>Rear</Text>
                <Text style={styles.splitValue}>{vehicle.rearPowerKw.toFixed(1)} kW</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.splitItem}>
                <Text style={styles.splitLabel}>Front</Text>
                <Text style={styles.splitValue}>{vehicle.frontPowerKw.toFixed(1)} kW</Text>
              </View>
            </View>
          </LiquidGlassView>

          {/* Stats Grid */}
          <View style={styles.grid}>
            <StatCard
              label="Regen Limit"
              value={`${vehicle.regenPowerLimitKw.toFixed(1)} kW`}
            />
            <StatCard
              label="Discharge Limit"
              value={`${vehicle.dischargePowerLimitKw.toFixed(1)} kW`}
            />
            <StatCard
              label="Total Discharge"
              value={`${vehicle.totalDischargeKwh.toFixed(1)} kWh`}
            />
            <StatCard
              label="Total Charge"
              value={`${vehicle.totalChargeKwh.toFixed(1)} kWh`}
              accent
            />
            <StatCard
              label="Battery Voltage"
              value={`${vehicle.batteryVoltage.toFixed(1)} V`}
            />
            <StatCard
              label="Battery Current"
              value={`${vehicle.batteryCurrent.toFixed(1)} A`}
            />
          </View>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
    padding: spacing.md,
    borderRadius: 18,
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