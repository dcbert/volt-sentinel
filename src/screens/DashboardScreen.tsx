import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { DashboardCard } from '../components/dashboard/DashboardCard';
import { PowerFlowBar } from '../components/gauges/PowerFlowBar';
import { Speedometer } from '../components/gauges/Speedometer';
import { ConnectionDot } from '../components/ui/ConnectionDot';
import { GridBackground } from '../components/ui/GridBackground';
import { ScreenScrollView } from '../components/ui/ScreenScrollView';
import { formatVehicleDisplayLabel } from '../can/vehicleProfile';
import { useSettingsStore } from '../store/useSettingsStore';
import { useVehicleStore } from '../store/useVehicleStore';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function DashboardScreen() {
  const {
    connectionStatus,
    speedKph,
    speedMph,
    rearPowerKw,
    frontPowerKw,
    regenPowerLimitKw,
    dischargePowerLimitKw,
    vehicleModel,
    vehiclePlatform,
  } = useVehicleStore(
    useShallow(state => ({
      connectionStatus: state.connectionStatus,
      speedKph: state.speedKph,
      speedMph: state.speedMph,
      rearPowerKw: state.rearPowerKw,
      frontPowerKw: state.frontPowerKw,
      regenPowerLimitKw: state.regenPowerLimitKw,
      dischargePowerLimitKw: state.dischargePowerLimitKw,
      vehicleModel: state.vehicleModel,
      vehiclePlatform: state.vehiclePlatform,
    })),
  );
  const vehicleLabel = formatVehicleDisplayLabel(vehicleModel, vehiclePlatform);
  const dashboardCards = useSettingsStore(state => state.dashboardCards);
  const totalPower = rearPowerKw + frontPowerKw;

  const visibleCards = useMemo(
    () =>
      [...dashboardCards]
        .filter(card => card.visible)
        .sort((a, b) => a.order - b.order),
    [dashboardCards],
  );

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              VoltSentinel
              {vehicleLabel ? (
                <Text style={styles.vehicleLabel}> · {vehicleLabel}</Text>
              ) : null}
            </Text>
            <ConnectionDot status={connectionStatus} />
          </View>

          <Speedometer speedKph={speedKph} speedMph={speedMph} />

          <View style={styles.powerSection}>
            <PowerFlowBar powerKw={totalPower} minKw={regenPowerLimitKw} maxKw={dischargePowerLimitKw} />
          </View>

          <View style={styles.grid}>
            {visibleCards.map(card => (
              <DashboardCard key={card.id} config={card} />
            ))}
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
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 12,
    flexShrink: 1,
  },
  vehicleLabel: {
    color: palette.textMuted,
    letterSpacing: 1.2,
    textTransform: 'none',
  },
  powerSection: {
    marginTop: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
});