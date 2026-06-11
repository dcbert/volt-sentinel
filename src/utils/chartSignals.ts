import type {CoreSignalKey} from '../can/types';
import type {VehicleState} from '../store/useVehicleStore';
import type {UnitSystem} from '../types/settings';
import {
  getChartSignalLabel,
  getChartSignalUnit,
} from '../config/charts';

export function resolveChartValue(
  state: VehicleState,
  signalKey: string,
  units: UnitSystem,
): number | null {
  if (signalKey === 'totalPowerKw') {
    return state.rearPowerKw + state.frontPowerKw;
  }

  if (signalKey === 'speed') {
    return units === 'metric' ? state.speedKph : state.speedMph;
  }

  if (signalKey in state) {
    const value = state[signalKey as keyof VehicleState];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
  }

  const custom = state.customSignals[signalKey];
  if (custom && typeof custom.value === 'number' && Number.isFinite(custom.value)) {
    return custom.value;
  }

  return null;
}

export function collectChartSampleValues(
  state: VehicleState,
  units: UnitSystem,
  trackedKeys: readonly string[],
): Record<string, number> {
  const values: Record<string, number> = {};

  for (const key of trackedKeys) {
    const value = resolveChartValue(state, key, units);
    if (value != null) {
      values[key] = value;
    }
  }

  return values;
}

export function getTrackedChartKeys(
  slotKeys: readonly string[],
  customKeys: readonly string[],
): string[] {
  const keys = new Set<string>(slotKeys);
  for (const key of customKeys) {
    keys.add(key);
  }
  keys.add('totalPowerKw');
  keys.add('speed');
  return [...keys];
}

export function describeChartSignal(
  signalKey: string,
  units: UnitSystem,
  labelOverride?: string,
): {label: string; unit: string} {
  return {
    label: labelOverride ?? getChartSignalLabel(signalKey),
    unit: getChartSignalUnit(signalKey, units),
  };
}

export function isCoreChartKey(key: string): key is CoreSignalKey {
  return !key.startsWith('custom:') && key !== 'totalPowerKw' && key !== 'speed';
}