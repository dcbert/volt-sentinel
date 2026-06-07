import type { CanFrame } from '../types/can';
import type {MockScenario} from '../types/settings';
import {encodePhysical, emptyFrameData} from './encodeSignal';

export type {MockScenario};

export interface MockVehicleSnapshot {
  tick: number;
  scenario: MockScenario;
  speedKph: number;
  socUi: number;
  rearTorqueNm: number;
  frontTorqueNm: number;
  rearPowerKw: number;
  frontPowerKw: number;
  batteryTempC: number;
  ambientTempC: number;
  odometerKm: number;
  estimatedRangeMi: number;
  batteryVoltage: number;
  batteryCurrent: number;
}

const PHASE_LENGTH = 600;

function phaseValue(tick: number, offset = 0): number {
  const t = ((tick + offset) % PHASE_LENGTH) / PHASE_LENGTH;
  return (Math.sin(t * Math.PI * 2) + 1) / 2;
}

function buildSnapshot(tick: number, scenario: MockScenario): MockVehicleSnapshot {
  const wave = phaseValue(tick);
  const accelWave = phaseValue(tick, 120);
  const regenWave = phaseValue(tick, 280);

  if (scenario === 'parked') {
    return {
      tick,
      scenario,
      speedKph: 0,
      socUi: 68.4,
      rearTorqueNm: 0,
      frontTorqueNm: 0,
      rearPowerKw: 0,
      frontPowerKw: 0,
      batteryTempC: 24.5,
      ambientTempC: 19,
      odometerKm: 42186.4,
      estimatedRangeMi: 238,
      batteryVoltage: 352.4,
      batteryCurrent: -2.1,
    };
  }

  if (scenario === 'charging') {
    const soc = 42 + wave * 18;
    return {
      tick,
      scenario,
      speedKph: 0,
      socUi: soc,
      rearTorqueNm: 0,
      frontTorqueNm: 0,
      rearPowerKw: -11.5,
      frontPowerKw: 0,
      batteryTempC: 31 + wave * 2,
      ambientTempC: 21,
      odometerKm: 42186.4,
      estimatedRangeMi: 120 + wave * 90,
      batteryVoltage: 388 + wave * 6,
      batteryCurrent: -(32 + wave * 48),
    };
  }

  const cruising = tick % PHASE_LENGTH < PHASE_LENGTH * 0.45;
  const braking = tick % PHASE_LENGTH > PHASE_LENGTH * 0.75;
  const speedKph = cruising
    ? 48 + accelWave * 74
    : braking
      ? Math.max(0, 62 - regenWave * 62)
      : 18 + wave * 42;
  const rearTorqueNm = braking
    ? -120 - regenWave * 160
    : cruising
      ? 40 + accelWave * 220
      : 10 + wave * 80;
  const frontTorqueNm = cruising ? 20 + accelWave * 90 : braking ? -40 : 8;
  const rearPowerKw = braking
    ? -18 - regenWave * 42
    : cruising
      ? 12 + accelWave * 95
      : 4 + wave * 20;
  const frontPowerKw = cruising ? 6 + accelWave * 35 : braking ? -8 : 2;
  const socUi = 76.2 - tick * 0.00035;

  return {
    tick,
    scenario,
    speedKph,
    socUi: Math.max(12, socUi),
    rearTorqueNm,
    frontTorqueNm,
    rearPowerKw,
    frontPowerKw,
    batteryTempC: 27 + wave * 8,
    ambientTempC: 18 + wave * 6,
    odometerKm: 42186.4 + tick * 0.0028,
    estimatedRangeMi: 210 + wave * 40,
    batteryVoltage: 355 + wave * 8,
    batteryCurrent: rearPowerKw > 0 ? -(18 + accelWave * 220) : 35 + regenWave * 90,
  };
}

function buildFrame(id: number, bytes: number[], busId = 0): CanFrame {
  return {
    busId,
    id,
    data: Uint8Array.from(bytes),
    timestamp: Date.now(),
  };
}

export function generateMockFrames(
  tick: number,
  scenario: MockScenario = 'driving',
): CanFrame[] {
  const state = buildSnapshot(tick, scenario);
  const driveState = scenario === 'charging' ? 1 : scenario === 'parked' ? 2 : 5;
  const gear = scenario === 'parked' || scenario === 'charging' ? 1 : 4;
  const pedal = scenario === 'driving' ? 18 + phaseValue(tick) * 55 : 0;

  const speedData = emptyFrameData();
  encodePhysical(12, 12, state.speedKph, 0.08, -40, false, speedData);
  encodePhysical(24, 8, state.speedKph, 1, 0, false, speedData);

  const socData = emptyFrameData();
  encodePhysical(0, 10, state.socUi, 0.1, 0, false, socData);
  encodePhysical(10, 10, state.socUi - 1.8, 0.1, 0, false, socData);
  encodePhysical(20, 10, state.socUi + 1.4, 0.1, 0, false, socData);
  encodePhysical(30, 10, state.socUi - 0.4, 0.1, 0, false, socData);

  const rearTorqueData = emptyFrameData();
  encodePhysical(27, 13, state.rearTorqueNm, 2, 0, true, rearTorqueData);
  encodePhysical(12, 13, state.rearTorqueNm * 0.95, 2, 0, true, rearTorqueData);

  const frontTorqueData = emptyFrameData();
  encodePhysical(27, 13, state.frontTorqueNm, 2, 0, true, frontTorqueData);
  encodePhysical(12, 13, state.frontTorqueNm * 0.95, 2, 0, true, frontTorqueData);

  const rearPowerData = emptyFrameData(7);
  encodePhysical(0, 11, state.rearPowerKw, 0.5, 0, true, rearPowerData);

  const frontPowerData = emptyFrameData(7);
  encodePhysical(0, 11, state.frontPowerKw, 0.5, 0, true, frontPowerData);

  const tempData = emptyFrameData();
  encodePhysical(0, 10, state.batteryTempC, 0.125, -40, false, tempData);
  encodePhysical(10, 10, state.batteryTempC - 4, 0.125, -40, false, tempData);
  encodePhysical(24, 8, state.ambientTempC, 0.5, -40, false, tempData);
  encodePhysical(40, 8, state.ambientTempC, 0.5, -40, false, tempData);

  const driveData = emptyFrameData();
  encodePhysical(16, 3, driveState, 1, 0, false, driveData);
  encodePhysical(21, 3, gear, 1, 0, false, driveData);
  encodePhysical(32, 8, pedal, 0.4, 0, false, driveData);

  const rangeData = emptyFrameData();
  encodePhysical(0, 10, state.estimatedRangeMi, 1, 0, false, rangeData);
  encodePhysical(16, 10, state.estimatedRangeMi + 18, 1, 0, false, rangeData);

  const batteryData = emptyFrameData();
  encodePhysical(0, 16, state.batteryVoltage, 0.01, 0, false, batteryData);
  encodePhysical(16, 15, state.batteryCurrent, -0.01, 0, true, batteryData);

  const limitsData = emptyFrameData();
  encodePhysical(0, 16, 77, 0.01, 0, false, limitsData);
  encodePhysical(16, 16, 235, 0.01, 0, false, limitsData);

  const energyData = emptyFrameData();
  encodePhysical(0, 32, 18432.5, 0.001, 0, false, energyData);
  encodePhysical(32, 32, 16210.2, 0.001, 0, false, energyData);

  const odometerData = emptyFrameData(4);
  encodePhysical(0, 32, state.odometerKm * 1000, 1, 0, false, odometerData);

  return [
    buildFrame(0x257, speedData),
    buildFrame(0x292, socData),
    buildFrame(0x108, rearTorqueData),
    buildFrame(0x186, frontTorqueData),
    buildFrame(0x266, rearPowerData),
    buildFrame(0x2e5, frontPowerData),
    buildFrame(0x321, tempData),
    buildFrame(0x118, driveData),
    buildFrame(0x33a, rangeData),
    buildFrame(0x132, batteryData),
    buildFrame(0x252, limitsData),
    buildFrame(0x3d2, energyData),
    buildFrame(0x3b6, odometerData),
  ];
}

export function getMockSnapshot(
  tick: number,
  scenario: MockScenario = 'driving',
): MockVehicleSnapshot {
  return buildSnapshot(tick, scenario);
}