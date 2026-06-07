import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {DashboardCardId} from '../../config/dashboardLayout';
import {useSettingsStore} from '../../store/useSettingsStore';
import {useVehicleStore} from '../../store/useVehicleStore';
import {palette} from '../../theme/colors';
import {typography} from '../../theme/typography';
import {BatteryRing} from '../gauges/BatteryRing';
import {GlassCard} from '../ui/GlassCard';

interface DashboardCardProps {
  cardId: DashboardCardId;
}

export function DashboardCard({cardId}: DashboardCardProps) {
  const vehicle = useVehicleStore();
  const units = useSettingsStore(state => state.units);

  const content = getCardContent(cardId, vehicle, units);
  if (!content) {
    return null;
  }

  return (
    <GlassCard style={styles.card} glow>
      {content}
    </GlassCard>
  );
}

function getCardContent(
  cardId: DashboardCardId,
  vehicle: ReturnType<typeof useVehicleStore.getState>,
  units: 'metric' | 'imperial',
) {
  switch (cardId) {
    case 'soc':
      return (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.label}>State of Charge</Text>
            <Text style={styles.value}>{vehicle.socUi.toFixed(1)}%</Text>
            <Text style={styles.meta}>
              {vehicle.socMin.toFixed(0)}–{vehicle.socMax.toFixed(0)}% band
            </Text>
          </View>
          <BatteryRing soc={vehicle.socUi} />
        </View>
      );
    case 'range':
      return (
        <>
          <Text style={styles.label}>Estimated Range</Text>
          <Text style={styles.value}>
            {units === 'metric'
              ? `${vehicle.estimatedRangeKm.toFixed(0)} km`
              : `${vehicle.estimatedRangeMi.toFixed(0)} mi`}
          </Text>
        </>
      );
    case 'rearTorque':
      return (
        <>
          <Text style={styles.label}>Rear Torque</Text>
          <Text style={styles.value}>
            {vehicle.rearTorqueActual.toFixed(0)} Nm
          </Text>
        </>
      );
    case 'frontTorque':
      return (
        <>
          <Text style={styles.label}>Front Torque</Text>
          <Text style={styles.value}>
            {vehicle.frontTorqueActual.toFixed(0)} Nm
          </Text>
        </>
      );
    case 'batteryTemp':
      return (
        <>
          <Text style={styles.label}>Battery Temp</Text>
          <Text style={styles.value}>
            {vehicle.batteryTempC.toFixed(1)}°C
          </Text>
        </>
      );
    case 'ambientTemp':
      return (
        <>
          <Text style={styles.label}>Ambient Temp</Text>
          <Text style={styles.value}>
            {vehicle.ambientTempC.toFixed(1)}°C
          </Text>
        </>
      );
    case 'gear':
      return (
        <>
          <Text style={styles.label}>Gear</Text>
          <Text style={styles.gear}>{vehicle.gear}</Text>
          <Text style={styles.meta}>{vehicle.driveState}</Text>
        </>
      );
    case 'odometer':
      return (
        <>
          <Text style={styles.label}>Odometer</Text>
          <Text style={styles.value}>
            {units === 'metric'
              ? `${vehicle.odometerKm.toFixed(1)} km`
              : `${(vehicle.odometerKm * 0.621371).toFixed(1)} mi`}
          </Text>
        </>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '46%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex: {
    flex: 1,
    paddingRight: 12,
  },
  label: {
    ...typography.label,
    color: palette.textMuted,
    marginBottom: 6,
  },
  value: {
    ...typography.value,
    color: palette.textPrimary,
  },
  gear: {
    fontSize: 40,
    fontWeight: '300',
    color: palette.textPrimary,
    letterSpacing: 4,
  },
  meta: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 4,
    textTransform: 'capitalize',
  },
});