import {create} from 'zustand';
import type {
  ConnectionStatus,
  DriveState,
  Gear,
  VehicleSignalUpdate,
} from '../types/can';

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
  setConnectionStatus: (status: ConnectionStatus) => void;
  updateSignals: (update: Partial<VehicleSignalUpdate>) => void;
  reset: () => void;
}

const initialVehicle: Omit<
  VehicleState,
  'setConnectionStatus' | 'updateSignals' | 'reset'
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
};

export const useVehicleStore = create<VehicleState>(set => ({
  ...initialVehicle,
  setConnectionStatus: status => set({connectionStatus: status}),
  updateSignals: update =>
    set(state => ({
      ...state,
      ...update,
      lastUpdate: Date.now(),
    })),
  reset: () => set({...initialVehicle}),
}));