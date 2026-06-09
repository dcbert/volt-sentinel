export type ByteOrder = 'motorola' | 'intel';

export interface SignalDef {
  name: string;
  startBit: number;
  bitLength: number;
  isSigned: boolean;
  byteOrder?: ByteOrder;
  scale?: number;
  offset?: number;
  unit?: string;
  min?: number;
  max?: number;
  precision?: number;
  valueTable?: Record<number, string>;
}

export interface CustomMessageDef {
  id: number;
  name: string;
  dlc: number;
  category?: string;
  signals: SignalDef[];
  enabled: boolean;
  source: 'core' | 'custom';
  importedAt?: string;
}

export interface CustomCANFile {
  version: string;
  app?: string;
  description?: string;
  exportedAt?: string;
  messages: Array<{
    id: number | string;
    name: string;
    dlc: number;
    category?: string;
    signals: SignalDef[];
  }>;
}

export interface CustomSignalValue {
  value: number | string;
  unit?: string;
  lastUpdate: number;
  messageId: number;
  messageName: string;
  precision?: number;
}

export type DashboardCardType = 'core' | 'custom-metric';

export interface DashboardCardConfig {
  id: string;
  type: DashboardCardType;
  visible: boolean;
  order: number;
  signalKey?: string;
  labelOverride?: string;
  unitOverride?: string;
  precision?: number;
}

export const CORE_SIGNAL_KEYS = [
  'speedKph',
  'speedMph',
  'uiSpeed',
  'socUi',
  'socMin',
  'socMax',
  'socAvg',
  'rearTorqueActual',
  'rearTorqueRequest',
  'frontTorqueActual',
  'frontTorqueRequest',
  'rearPowerKw',
  'frontPowerKw',
  'batteryTempC',
  'coolantTempPowertrainC',
  'ambientTempC',
  'odometerKm',
  'gear',
  'driveState',
  'pedalPosition',
  'brakePedal',
  'batteryVoltage',
  'batteryCurrent',
  'estimatedRangeMi',
  'estimatedRangeKm',
  'regenPowerLimitKw',
  'dischargePowerLimitKw',
  'totalDischargeKwh',
  'totalChargeKwh',
] as const;

export type CoreSignalKey = (typeof CORE_SIGNAL_KEYS)[number];

export const CORE_SIGNAL_LABELS: Record<CoreSignalKey, string> = {
  speedKph: 'Speed (km/h)',
  speedMph: 'Speed (mph)',
  uiSpeed: 'UI Speed',
  socUi: 'SOC UI',
  socMin: 'SOC Min',
  socMax: 'SOC Max',
  socAvg: 'SOC Average',
  rearTorqueActual: 'Rear Torque Actual',
  rearTorqueRequest: 'Rear Torque Request',
  frontTorqueActual: 'Front Torque Actual',
  frontTorqueRequest: 'Front Torque Request',
  rearPowerKw: 'Rear Power',
  frontPowerKw: 'Front Power',
  batteryTempC: 'Battery Temp',
  coolantTempPowertrainC: 'Coolant Temp',
  ambientTempC: 'Ambient Temp',
  odometerKm: 'Odometer',
  gear: 'Gear',
  driveState: 'Drive State',
  pedalPosition: 'Pedal Position',
  brakePedal: 'Brake Pedal',
  batteryVoltage: 'Battery Voltage',
  batteryCurrent: 'Battery Current',
  estimatedRangeMi: 'Range (mi)',
  estimatedRangeKm: 'Range (km)',
  regenPowerLimitKw: 'Regen Power Limit',
  dischargePowerLimitKw: 'Discharge Power Limit',
  totalDischargeKwh: 'Total Discharge',
  totalChargeKwh: 'Total Charge',
};

export const CORE_SIGNAL_UNITS: Partial<Record<CoreSignalKey, string>> = {
  speedKph: 'km/h',
  speedMph: 'mph',
  uiSpeed: '',
  socUi: '%',
  socMin: '%',
  socMax: '%',
  socAvg: '%',
  rearTorqueActual: 'Nm',
  rearTorqueRequest: 'Nm',
  frontTorqueActual: 'Nm',
  frontTorqueRequest: 'Nm',
  rearPowerKw: 'kW',
  frontPowerKw: 'kW',
  batteryTempC: '°C',
  coolantTempPowertrainC: '°C',
  ambientTempC: '°C',
  odometerKm: 'km',
  batteryVoltage: 'V',
  batteryCurrent: 'A',
  estimatedRangeMi: 'mi',
  estimatedRangeKm: 'km',
  regenPowerLimitKw: 'kW',
  dischargePowerLimitKw: 'kW',
  totalDischargeKwh: 'kWh',
  totalChargeKwh: 'kWh',
};

export function makeSignalKey(messageName: string, signalName: string): string {
  return `${messageName}_${signalName}`;
}