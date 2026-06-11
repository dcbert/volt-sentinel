import {LiquidGlassView} from '@callstack/liquid-glass';
import {useNavigation, type NavigationProp} from '@react-navigation/native';
import type {ParamListBase} from '@react-navigation/native';
import {formatDistanceToNow} from 'date-fns';
import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {MonitoredSignalRow} from '../components/can/MonitoredSignalRow';
import {DenseMetricCell} from '../components/status/DenseMetricCell';
import {ScreenFrame} from '../components/ui/ScreenFrame';
import {ScreenScrollView} from '../components/ui/ScreenScrollView';
import {formatVehicleDisplayLabel} from '../can/vehicleProfile';
import {useOrientation} from '../hooks/useOrientation';
import {openSignalBrowser} from '../navigation/navigationHelpers';
import {
  findCustomSignalByKey,
  useSettingsStore,
} from '../store/useSettingsStore';
import {useVehicleStore} from '../store/useVehicleStore';
import {useShallow} from 'zustand/react/shallow';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import {useTheme} from '../theme/useTheme';

export function VehicleStatusScreen() {
  const navigation = useNavigation();
  const {accent} = useTheme();
  const {isLandscape} = useOrientation();
  const units = useSettingsStore(state => state.units);
  const vehicle = useVehicleStore(
    useShallow(state => ({
      lastUpdate: state.lastUpdate,
      driveState: state.driveState,
      gear: state.gear,
      pedalPosition: state.pedalPosition,
      brakePedal: state.brakePedal,
      speedKph: state.speedKph,
      speedMph: state.speedMph,
      coolantTempPowertrainC: state.coolantTempPowertrainC,
      ambientTempC: state.ambientTempC,
      batteryTempC: state.batteryTempC,
      rearTorqueRequest: state.rearTorqueRequest,
      rearTorqueActual: state.rearTorqueActual,
      frontTorqueRequest: state.frontTorqueRequest,
      frontTorqueActual: state.frontTorqueActual,
      rearPowerKw: state.rearPowerKw,
      frontPowerKw: state.frontPowerKw,
      socUi: state.socUi,
      socMin: state.socMin,
      socAvg: state.socAvg,
      socMax: state.socMax,
      odometerKm: state.odometerKm,
      batteryVoltage: state.batteryVoltage,
      batteryCurrent: state.batteryCurrent,
      estimatedRangeKm: state.estimatedRangeKm,
      estimatedRangeMi: state.estimatedRangeMi,
      regenPowerLimitKw: state.regenPowerLimitKw,
      dischargePowerLimitKw: state.dischargePowerLimitKw,
      vehicleModel: state.vehicleModel,
      vehiclePlatform: state.vehiclePlatform,
    })),
  );
  const customMessages = useSettingsStore(state => state.customCANMessages);
  const monitoredSignalKeys = useSettingsStore(
    state => state.monitoredSignalKeys,
  );

  const lastUpdate = vehicle.lastUpdate
    ? formatDistanceToNow(vehicle.lastUpdate, {addSuffix: true})
    : 'never';
  const vehicleLabel = formatVehicleDisplayLabel(
    vehicle.vehicleModel,
    vehicle.vehiclePlatform,
  );
  const columns = isLandscape ? 4 : 2;
  const totalPower = vehicle.rearPowerKw + vehicle.frontPowerKw;

  const coreMetrics = useMemo(
    () => [
      {label: 'Drive', value: vehicle.driveState},
      {label: 'Gear', value: vehicle.gear},
      {
        label: 'Speed',
        value:
          units === 'metric'
            ? `${vehicle.speedKph.toFixed(0)} km/h`
            : `${vehicle.speedMph.toFixed(0)} mph`,
      },
      {label: 'Pedal', value: `${vehicle.pedalPosition.toFixed(0)}%`},
      {
        label: 'Brake',
        value: vehicle.brakePedal ? 'Pressed' : 'Released',
      },
      {label: 'SOC', value: `${vehicle.socUi.toFixed(1)}%`},
      {
        label: 'SOC Band',
        value: `${vehicle.socMin.toFixed(0)}–${vehicle.socMax.toFixed(0)}%`,
      },
      {label: 'SOC Avg', value: `${vehicle.socAvg.toFixed(1)}%`},
      {
        label: 'Range',
        value:
          units === 'metric'
            ? `${vehicle.estimatedRangeKm.toFixed(0)} km`
            : `${vehicle.estimatedRangeMi.toFixed(0)} mi`,
      },
      {
        label: 'Odometer',
        value:
          units === 'metric'
            ? `${vehicle.odometerKm.toFixed(1)} km`
            : `${(vehicle.odometerKm * 0.621371).toFixed(1)} mi`,
      },
      {
        label: 'Battery V',
        value: `${vehicle.batteryVoltage.toFixed(1)} V`,
      },
      {
        label: 'Battery A',
        value: `${vehicle.batteryCurrent.toFixed(1)} A`,
      },
      {label: 'Power', value: `${totalPower.toFixed(1)} kW`},
      {label: 'Rear Pwr', value: `${vehicle.rearPowerKw.toFixed(1)} kW`},
      {label: 'Front Pwr', value: `${vehicle.frontPowerKw.toFixed(1)} kW`},
      {
        label: 'Rear Tq Req',
        value: `${vehicle.rearTorqueRequest.toFixed(0)} Nm`,
      },
      {
        label: 'Rear Tq',
        value: `${vehicle.rearTorqueActual.toFixed(0)} Nm`,
      },
      {
        label: 'Front Tq Req',
        value: `${vehicle.frontTorqueRequest.toFixed(0)} Nm`,
      },
      {
        label: 'Front Tq',
        value: `${vehicle.frontTorqueActual.toFixed(0)} Nm`,
      },
      {
        label: 'Batt Temp',
        value: `${vehicle.batteryTempC.toFixed(1)}°C`,
      },
      {
        label: 'Coolant',
        value: `${vehicle.coolantTempPowertrainC.toFixed(1)}°C`,
      },
      {
        label: 'Ambient',
        value: `${vehicle.ambientTempC.toFixed(1)}°C`,
      },
      {
        label: 'Regen Lim',
        value: `${vehicle.regenPowerLimitKw.toFixed(0)} kW`,
      },
      {
        label: 'Disch Lim',
        value: `${vehicle.dischargePowerLimitKw.toFixed(0)} kW`,
      },
      ...(vehicleLabel
        ? [{label: 'Vehicle', value: vehicleLabel}]
        : []),
    ],
    [totalPower, units, vehicle, vehicleLabel],
  );

  const monitoredItems = useMemo(
    () =>
      monitoredSignalKeys
        .map(key => {
          const match = findCustomSignalByKey(key, customMessages);
          if (!match) {
            return null;
          }
          return {
            key,
            signal: match.signal,
            message: match.message,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [customMessages, monitoredSignalKeys],
  );

  const totalCustomSignals = useMemo(
    () =>
      customMessages.reduce(
        (count, message) => count + message.signals.length,
        0,
      ),
    [customMessages],
  );

  return (
    <ScreenFrame>
      <ScreenScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <View style={styles.topRowText}>
            <Text style={styles.title}>VEHICLE STATUS</Text>
            <Text style={styles.subtitle}>
              Updated {lastUpdate}
              {vehicleLabel ? ` · ${vehicleLabel}` : ''}
            </Text>
          </View>
          <Pressable
            onPress={() =>
              openSignalBrowser(navigation as NavigationProp<ParamListBase>)
            }
            hitSlop={8}>
            <Text style={[styles.manageAction, {color: accent.primary}]}>
              Pin signals
            </Text>
          </Pressable>
        </View>

        <LiquidGlassView style={styles.metricsCard} tintColor="#0A0E17">
          <View style={styles.metricsGrid}>
            {coreMetrics.map(metric => (
              <DenseMetricCell
                key={metric.label}
                label={metric.label}
                value={metric.value}
                columns={columns}
              />
            ))}
          </View>
        </LiquidGlassView>

        <View style={styles.pinnedHeader}>
          <Text style={styles.sectionTitle}>
            Pinned signals · {monitoredItems.length}
            {totalCustomSignals > 0 ? ` / ${totalCustomSignals}` : ''}
          </Text>
        </View>

        <LiquidGlassView style={styles.pinnedCard} tintColor="#0A0E17">
          {customMessages.length === 0 ? (
            <Text style={styles.emptyText}>
              Import a CAN pack in Settings, then pin signals here.
            </Text>
          ) : monitoredItems.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {totalCustomSignals} signals available — pin what you need.
              </Text>
              <Pressable
                onPress={() =>
                  openSignalBrowser(navigation as NavigationProp<ParamListBase>)
                }>
                <Text style={[styles.emptyAction, {color: accent.primary}]}>
                  Browse & pin
                </Text>
              </Pressable>
            </View>
          ) : (
            monitoredItems.map(item => (
              <MonitoredSignalRow
                key={item.key}
                signalKey={item.key}
                signalName={item.signal.name}
                messageName={item.message.name}
                unit={item.signal.unit}
                definition={item.signal}
                compact
              />
            ))
          )}
        </LiquidGlassView>
      </ScreenScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  topRowText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  manageAction: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 11,
  },
  metricsCard: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pinnedHeader: {
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.label,
    color: palette.textMuted,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  pinnedCard: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  emptyState: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  emptyText: {
    ...typography.caption,
    color: palette.textSecondary,
    fontSize: 12,
  },
  emptyAction: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 11,
  },
});