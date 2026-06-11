import {create} from 'zustand';
import type {
  ConnectionStatus,
  DriveState,
  Gear,
  TeslaDrivetrain,
  TeslaPlatform,
  VehicleSignalUpdate,
} from '../types/can';
import type {CustomSignalValue} from '../can/types';
import {CORE_SIGNAL_UNITS} from '../can/types';
import type {CoreSignalKey} from '../can/types';

export interface VehicleState {
  connectionStatus: ConnectionStatus;
  lastUpdate: number | null;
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
  vehicleModel: string;
  vehiclePlatform: TeslaPlatform;
  vehicleDrivetrain: TeslaDrivetrain;
  vehicleVin: string | null;
  customSignals: Record<string, CustomSignalValue>;
  setConnectionStatus: (status: ConnectionStatus) => void;
  updateSignals: (update: Partial<VehicleSignalUpdate>) => void;
  updateCustomSignals: (
    updates: Record<string, Partial<CustomSignalValue>>,
  ) => void;
  applyCanBatch: (batch: {
    core: Partial<VehicleSignalUpdate>;
    customSignals: Record<string, Partial<CustomSignalValue>>;
  }) => void;
  reset: () => void;
}

const initialVehicle: Omit<
  VehicleState,
  | 'setConnectionStatus'
  | 'updateSignals'
  | 'updateCustomSignals'
  | 'applyCanBatch'
  | 'reset'
> = {
  connectionStatus: 'disconnected',
  lastUpdate: null,
  speedKph: 0,
  speedMph: 0,
  uiSpeed: 0,
  socUi: 0,
  socMin: 0,
  socMax: 0,
  socAvg: 0,
  rearTorqueActual: 0,
  rearTorqueRequest: 0,
  frontTorqueActual: 0,
  frontTorqueRequest: 0,
  rearPowerKw: 0,
  frontPowerKw: 0,
  batteryTempC: 0,
  coolantTempPowertrainC: 0,
  ambientTempC: 0,
  odometerKm: 0,
  gear: 'unknown',
  driveState: 'unknown',
  pedalPosition: 0,
  brakePedal: 0,
  batteryVoltage: 0,
  batteryCurrent: 0,
  estimatedRangeMi: 0,
  estimatedRangeKm: 0,
  regenPowerLimitKw: 0,
  dischargePowerLimitKw: 0,
  totalDischargeKwh: 0,
  totalChargeKwh: 0,
  vehicleModel: 'Unknown',
  vehiclePlatform: 'unknown',
  vehicleDrivetrain: 'unknown',
  vehicleVin: null,
  customSignals: {},
};

export const useVehicleStore = create<VehicleState>(set => ({
  ...initialVehicle,
  setConnectionStatus: status => set({connectionStatus: status}),
  updateSignals: update =>
    set({...update, lastUpdate: Date.now()}),
  updateCustomSignals: updates =>
    set(state => {
      const nextCustomSignals = {...state.customSignals};
      const timestamp = Date.now();
      for (const [key, partial] of Object.entries(updates)) {
        nextCustomSignals[key] = {
          ...nextCustomSignals[key],
          ...partial,
          lastUpdate: partial.lastUpdate ?? timestamp,
        } as CustomSignalValue;
      }
      return {
        customSignals: nextCustomSignals,
        lastUpdate: timestamp,
      };
    }),
  applyCanBatch: ({core, customSignals}) =>
    set(state => {
      const timestamp = Date.now();
      let nextCustom = state.customSignals;
      const customKeys = Object.keys(customSignals);

      if (customKeys.length > 0) {
        nextCustom = {...state.customSignals};
        for (const [key, partial] of Object.entries(customSignals)) {
          nextCustom[key] = {
            ...nextCustom[key],
            ...partial,
            lastUpdate: partial.lastUpdate ?? timestamp,
          } as CustomSignalValue;
        }
      }

      return {
        ...core,
        customSignals: nextCustom,
        lastUpdate: timestamp,
      };
    }),
  reset: () => set({...initialVehicle}),
}));

export function useCustomSignal(key: string): CustomSignalValue | undefined {
  return useVehicleStore(state => state.customSignals[key]);
}

export function useAllCustomSignals(): Record<string, CustomSignalValue> {
  return useVehicleStore(state => state.customSignals);
}

export function getCoreSignalValue(
  state: VehicleState,
  key: string,
): number | string | undefined {
  if (key in state) {
    const value = state[key as keyof VehicleState];
    if (typeof value === 'number' || typeof value === 'string') {
      return value;
    }
  }
  return undefined;
}

export function getCoreSignalUnit(key: string): string | undefined {
  return CORE_SIGNAL_UNITS[key as CoreSignalKey];
}