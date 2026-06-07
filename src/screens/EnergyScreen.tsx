import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {PowerFlowBar} from '../components/gauges/PowerFlowBar';
import {GlassCard} from '../components/ui/GlassCard';
import {GridBackground} from '../components/ui/GridBackground';
import {useVehicleStore} from '../store/useVehicleStore';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import {useTheme} from '../theme/useTheme';

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  const theme = useTheme();

  return (
    <GlassCard style={styles.statCard} glow={accent}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[
          styles.value,
          accent && {color: theme.accent.primary},
        ]}>
        {value}
      </Text>
    </GlassCard>
  );
}

export function EnergyScreen() {
  const vehicle = useVehicleStore();
  const totalPower = vehicle.rearPowerKw + vehicle.frontPowerKw;

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>ENERGY</Text>
          <Text style={styles.subtitle}>Real-time power flow</Text>

          <GlassCard glow style={styles.flowCard}>
            <PowerFlowBar powerKw={totalPower} maxKw={150} />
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
          </GlassCard>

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
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: -8,
  },
  flowCard: {
    marginTop: spacing.sm,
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
  },
  splitValue: {
    ...typography.value,
    color: palette.textPrimary,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: palette.glassBorder,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
  },
  label: {
    ...typography.label,
    color: palette.textMuted,
    marginBottom: 6,
  },
  value: {
    ...typography.value,
    color: palette.textPrimary,
    fontSize: 20,
  },
});