import type {CoreSignalKey} from '../can/types';
import {CORE_SIGNAL_LABELS, CORE_SIGNAL_UNITS} from '../can/types';
import type {ChartSlotConfig, ChartTimeWindowSec} from '../types/charts';

export const CHART_SAMPLE_HZ = 2;
export const CHART_SAMPLE_MS = 1000 / CHART_SAMPLE_HZ;
export const CHART_MAX_CAPACITY = 600;
export const CHART_MAX_RENDER_POINTS = 120;

export const CHART_TIME_WINDOWS: Array<{
  value: ChartTimeWindowSec;
  label: string;
}> = [
  {value: 30, label: '30s'},
  {value: 60, label: '1m'},
  {value: 180, label: '3m'},
  {value: 300, label: '5m'},
];

export const DEFAULT_CHART_TIME_WINDOW: ChartTimeWindowSec = 60;

export const CHART_PALETTE = [
  '#00f5ff',
  '#f97316',
  '#22c55e',
  '#a78bfa',
  '#3b82f6',
  '#f472b6',
  '#eab308',
  '#22d3ee',
] as const;

/** Virtual keys resolved at sample time (not raw store fields). */
export const VIRTUAL_CHART_SIGNALS = ['totalPowerKw', 'speed'] as const;
export type VirtualChartSignalKey = (typeof VIRTUAL_CHART_SIGNALS)[number];

export type ChartableSignalKey = CoreSignalKey | VirtualChartSignalKey | string;

export const DEFAULT_CHARTABLE_CORE_KEYS: Array<CoreSignalKey | VirtualChartSignalKey> =
  [
    'totalPowerKw',
    'socUi',
    'speed',
    'batteryTempC',
    'rearPowerKw',
    'frontPowerKw',
    'batteryVoltage',
    'batteryCurrent',
    'pedalPosition',
    'rearTorqueActual',
    'frontTorqueActual',
    'coolantTempPowertrainC',
    'ambientTempC',
    'estimatedRangeKm',
    'regenPowerLimitKw',
    'dischargePowerLimitKw',
  ];

export const DEFAULT_CHART_SLOTS: ChartSlotConfig[] = [
  {
    id: 'chart-power',
    signalKey: 'totalPowerKw',
    visible: true,
    order: 0,
    color: CHART_PALETTE[1],
  },
  {
    id: 'chart-soc',
    signalKey: 'socUi',
    visible: true,
    order: 1,
    color: CHART_PALETTE[2],
  },
  {
    id: 'chart-speed',
    signalKey: 'speed',
    visible: true,
    order: 2,
    color: CHART_PALETTE[0],
  },
  {
    id: 'chart-battery-temp',
    signalKey: 'batteryTempC',
    visible: true,
    order: 3,
    color: CHART_PALETTE[3],
  },
];

export function getChartSignalLabel(key: string): string {
  if (key === 'totalPowerKw') {
    return 'Total Power';
  }
  if (key === 'speed') {
    return 'Speed';
  }
  if (key in CORE_SIGNAL_LABELS) {
    return CORE_SIGNAL_LABELS[key as CoreSignalKey];
  }
  return key;
}

export function getChartSignalUnit(key: string, units: 'metric' | 'imperial'): string {
  if (key === 'totalPowerKw') {
    return 'kW';
  }
  if (key === 'speed') {
    return units === 'metric' ? 'km/h' : 'mph';
  }
  return CORE_SIGNAL_UNITS[key as CoreSignalKey] ?? '';
}

export function migrateChartSlots(
  slots?: Array<Partial<ChartSlotConfig> & Pick<ChartSlotConfig, 'id' | 'signalKey'>>,
): ChartSlotConfig[] {
  if (!slots || slots.length === 0) {
    return DEFAULT_CHART_SLOTS;
  }

  return slots.map((slot, index) => ({
    id: slot.id,
    signalKey: slot.signalKey,
    visible: slot.visible ?? true,
    order: slot.order ?? index,
    color: slot.color ?? CHART_PALETTE[index % CHART_PALETTE.length],
    labelOverride: slot.labelOverride,
  }));
}