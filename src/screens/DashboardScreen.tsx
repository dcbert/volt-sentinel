import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DashboardCard } from '../components/dashboard/DashboardCard';
import { PowerFlowBar } from '../components/gauges/PowerFlowBar';
import { Speedometer } from '../components/gauges/Speedometer';
import { ConnectionDot } from '../components/ui/ConnectionDot';
import { GridBackground } from '../components/ui/GridBackground';
import type { DashboardCardId } from '../config/dashboardLayout';
import { useSettingsStore } from '../store/useSettingsStore';
import { useVehicleStore } from '../store/useVehicleStore';
import { palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function DashboardScreen() {
  const vehicle = useVehicleStore();
  const dashboardCards = useSettingsStore(state => state.dashboardCards);
  const totalPower = vehicle.rearPowerKw + vehicle.frontPowerKw;

  const visibleCards = useMemo(
    () =>
      [...dashboardCards]
        .filter(card => card.visible)
        .sort((a, b) => a.order - b.order)
        .map(card => card.id as DashboardCardId),
    [dashboardCards],
  );

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>VoltSentinel</Text>
            <ConnectionDot status={vehicle.connectionStatus} />
          </View>

          <Speedometer
            speedKph={vehicle.speedKph}
            speedMph={vehicle.speedMph}
          />

          <View style={styles.powerSection}>
            <PowerFlowBar powerKw={totalPower} />
          </View>

          <View style={styles.grid}>
            {visibleCards.map(cardId => (
              <DashboardCard key={cardId} cardId={cardId} />
            ))}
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
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xxxl,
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