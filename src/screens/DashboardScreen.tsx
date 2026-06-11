import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useShallow} from 'zustand/react/shallow';
import {DashboardCard} from '../components/dashboard/DashboardCard';
import {PowerFlowBar} from '../components/gauges/PowerFlowBar';
import {Speedometer} from '../components/gauges/Speedometer';
import {ConnectionDot} from '../components/ui/ConnectionDot';
import {ScreenFrame} from '../components/ui/ScreenFrame';
import {ScreenScrollView} from '../components/ui/ScreenScrollView';
import {formatVehicleDisplayLabel} from '../can/vehicleProfile';
import {useOrientation} from '../hooks/useOrientation';
import {useScreenPadding} from '../hooks/useScreenPadding';
import {useSettingsStore} from '../store/useSettingsStore';
import {useVehicleStore} from '../store/useVehicleStore';
import {computeDashboardLayout} from '../utils/dashboardLayout';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';

function DashboardHeader({
  vehicleLabel,
  connectionStatus,
  compact = false,
}: {
  vehicleLabel: string | null;
  connectionStatus: ReturnType<typeof useVehicleStore.getState>['connectionStatus'];
  compact?: boolean;
}) {
  return (
    <View style={styles.header}>
      <Text
        style={[styles.title, compact && styles.titleCompact]}
        numberOfLines={1}>
        VoltSentinel
        {vehicleLabel ? (
          <Text style={styles.vehicleLabel}> · {vehicleLabel}</Text>
        ) : null}
      </Text>
      <ConnectionDot status={connectionStatus} />
    </View>
  );
}

export function DashboardScreen() {
  const {isLandscape, height, width} = useOrientation();
  const {insets, tabBar} = useScreenPadding();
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

  const layout = useMemo(
    () =>
      computeDashboardLayout({
        width,
        height,
        insetTop: insets.top,
        insetLeft: insets.left,
        insetRight: insets.right,
        insetBottom: insets.bottom,
        tabBarHeight: tabBar,
        cardCount: visibleCards.length,
      }),
    [
      height,
      insets.bottom,
      insets.left,
      insets.right,
      insets.top,
      tabBar,
      visibleCards.length,
      width,
    ],
  );

  if (isLandscape) {
    return (
      <ScreenFrame bottomInset={layout.bottomInset}>
        <DashboardHeader
          vehicleLabel={vehicleLabel}
          connectionStatus={connectionStatus}
          compact
        />

        <View style={[styles.landscapeBody, {height: layout.bodyHeight}]}>
          <View
            style={[styles.landscapeLeft, {width: layout.leftPanelWidth}]}>
            <Speedometer
              speedKph={speedKph}
              speedMph={speedMph}
              size={layout.speedometerSize}
              glassPadding={layout.speedometerPadding}
            />
          </View>

          <View style={styles.landscapeRight}>
            <PowerFlowBar
              powerKw={totalPower}
              minKw={regenPowerLimitKw}
              maxKw={dischargePowerLimitKw}
            />

            <View style={[styles.landscapeGrid, {gap: layout.cardGap}]}>
              {visibleCards.map(card => (
                <DashboardCard
                  key={card.id}
                  config={card}
                  compact
                  width={layout.cardWidth}
                />
              ))}
            </View>
          </View>
        </View>
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame>
      <ScreenScrollView contentContainerStyle={styles.scroll}>
        <DashboardHeader
          vehicleLabel={vehicleLabel}
          connectionStatus={connectionStatus}
        />

        <Speedometer speedKph={speedKph} speedMph={speedMph} />

        <View style={styles.powerSection}>
          <PowerFlowBar
            powerKw={totalPower}
            minKw={regenPowerLimitKw}
            maxKw={dischargePowerLimitKw}
          />
        </View>

        <View style={styles.grid}>
          {visibleCards.map(card => (
            <DashboardCard key={card.id} config={card} />
          ))}
        </View>
      </ScreenScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.lg,
  },
  landscapeBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  landscapeLeft: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  landscapeRight: {
    flex: 1,
    justifyContent: 'space-evenly',
    gap: spacing.sm,
    minWidth: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 28,
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 12,
    flex: 1,
    flexShrink: 1,
  },
  titleCompact: {
    fontSize: 11,
    letterSpacing: 1,
  },
  vehicleLabel: {
    color: palette.textMuted,
    letterSpacing: 0.8,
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
  landscapeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
  },
});