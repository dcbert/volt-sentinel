export interface CanFrame {
  busId: number;
  id: number;
  data: Uint8Array;
  timestamp: number;
}

export type SignalType = 'unsigned' | 'signed';

export interface SignalDefinition {
  name: string;
  startBit: number;
  length: number;
  type: SignalType;
  scale?: number;
  offset?: number;
  isLittleEndian?: boolean;
}

export type SignalValues = Record<string, number>;

export interface MessageDefinition {
  id: number;
  name: string;
  signals: SignalDefinition[];
  apply: (values: SignalValues) => Partial<VehicleSignalUpdate>;
}

export type TeslaDrivetrain = 'RWD' | 'AWD' | 'unknown';
export type TeslaPlatform =
  | 'model3-highland'
  | 'model3'
  | 'modely'
  | 'models'
  | 'modelx'
  | 'unknown';

export interface VehicleSignalUpdate {
  speedKph: number;
  speedMph: number;
  uiSpeed: number;
  socUi: number;
  socMin: number;
  socMax: number;
  socAvg: number;
  rearTorqueActual: number;
  rearTorqueRequest: number;
  frontTorqueActual: number;
  frontTorqueRequest: number;
  rearPowerKw: number;
  frontPowerKw: number;
  batteryTempC: number;
  coolantTempPowertrainC: number;
  ambientTempC: number;
  odometerKm: number;
  gear: Gear;
  driveState: DriveState;
  pedalPosition: number;
  brakePedal: number;
  batteryVoltage: number;
  batteryCurrent: number;
  estimatedRangeMi: number;
  estimatedRangeKm: number;
  regenPowerLimitKw: number;
  dischargePowerLimitKw: number;
  totalDischargeKwh: number;
  totalChargeKwh: number;
  vehicleModel?: string;
  vehiclePlatform?: TeslaPlatform;
  vehicleDrivetrain?: TeslaDrivetrain;
  vehicleVin?: string;
}

export type Gear = 'P' | 'R' | 'N' | 'D' | 'idle' | 'unknown';
export type DriveState =
  | 'idle'
  | 'charge'
  | 'park'
  | 'driving'
  | 'unknown';

export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting';