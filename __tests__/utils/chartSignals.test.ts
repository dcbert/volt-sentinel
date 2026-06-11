import {resolveChartValue} from '../../src/utils/chartSignals';
import type {VehicleState} from '../../src/store/useVehicleStore';

const baseState = {
  speedKph: 80,
  speedMph: 50,
  rearPowerKw: 12,
  frontPowerKw: 8,
  socUi: 72,
  customSignals: {
    'BMS_packVoltage': {value: 390, lastUpdate: Date.now()},
  },
} as unknown as VehicleState;

describe('chartSignals', () => {
  it('resolves virtual total power', () => {
    expect(resolveChartValue(baseState, 'totalPowerKw', 'metric')).toBe(20);
  });

  it('resolves speed based on units', () => {
    expect(resolveChartValue(baseState, 'speed', 'metric')).toBe(80);
    expect(resolveChartValue(baseState, 'speed', 'imperial')).toBe(50);
  });

  it('resolves custom signal values', () => {
    expect(resolveChartValue(baseState, 'BMS_packVoltage', 'metric')).toBe(390);
  });
});