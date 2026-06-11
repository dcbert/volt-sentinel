import type {CanFrame} from '../types/can';
import {extractSignal} from './bitExtractor';

export type TeslaDrivetrain = 'RWD' | 'AWD' | 'unknown';
export type TeslaPlatform =
  | 'model3-highland'
  | 'model3'
  | 'modely'
  | 'models'
  | 'modelx'
  | 'unknown';

export interface VehicleProfile {
  platform: TeslaPlatform;
  model: string;
  drivetrain: TeslaDrivetrain;
  chassisType: number | null;
  vin: string | null;
}

const VIN_MUX_LAYOUT: Record<number, {startByte: number; length: number; offset: number}> =
  {
    16: {startByte: 5, length: 3, offset: 0},
    17: {startByte: 1, length: 7, offset: 3},
    18: {startByte: 1, length: 7, offset: 10},
  };

const VIN_MODEL_CODES: Record<string, string> = {
  S: 'Model S',
  '3': 'Model 3',
  X: 'Model X',
  Y: 'Model Y',
};

const INITIAL_PROFILE: VehicleProfile = {
  platform: 'unknown',
  model: 'Unknown',
  drivetrain: 'unknown',
  chassisType: null,
  vin: null,
};

export const VEHICLE_PROBE_IDS = [0x7ff, 0x405] as const;

const ID_DI_TORQUE = 0x108;
const ID_DIS_TORQUE = 0x1d8;
const ID_DIS_FRONT_TORQUE = 0x186;

export class VehicleProfileDetector {
  private profile: VehicleProfile = {...INITIAL_PROFILE};
  private vinChars = new Array<string | undefined>(17);
  private seenIds = new Set<number>();

  observeFrame(frame: CanFrame): Partial<VehicleProfile> | null {
    this.seenIds.add(frame.id);

    if (frame.id === 0x405) {
      return this.observeVinFrame(frame);
    }

    if (frame.id === 0x7ff) {
      return this.observeCarConfigFrame(frame);
    }

    return this.refreshDerivedProfile();
  }

  getProfile(): VehicleProfile {
    return {...this.profile};
  }

  private observeVinFrame(frame: CanFrame): Partial<VehicleProfile> | null {
    const mux = extractSignal(frame.data, {
      name: 'vinMux',
      startBit: 0,
      length: 8,
      type: 'unsigned',
    });

    const layout = VIN_MUX_LAYOUT[mux];
    if (!layout) {
      return null;
    }

    for (let i = 0; i < layout.length; i++) {
      const byteIndex = layout.startByte + i;
      if (byteIndex >= frame.data.length) {
        break;
      }
      const code = frame.data[byteIndex];
      if (code === 0) {
        continue;
      }
      this.vinChars[layout.offset + i] = String.fromCharCode(code);
    }

    const vin = this.vinChars.every(char => char !== undefined)
      ? this.vinChars.join('')
      : null;

    if (!vin || vin.length !== 17) {
      return null;
    }

    this.profile.vin = vin;
    this.profile.model = modelFromVin(vin);
    return this.refreshDerivedProfile();
  }

  private observeCarConfigFrame(frame: CanFrame): Partial<VehicleProfile> | null {
    const mux = extractSignal(frame.data, {
      name: 'configMux',
      startBit: 0,
      length: 8,
      type: 'unsigned',
    });

    if (mux === 1) {
      const drivetrainRaw = extractSignal(frame.data, {
        name: 'drivetrainType',
        startBit: 10,
        length: 1,
        type: 'unsigned',
      });
      this.profile.drivetrain = drivetrainRaw === 1 ? 'AWD' : 'RWD';
    }

    if (mux === 3) {
      this.profile.chassisType = extractSignal(frame.data, {
        name: 'chassisType',
        startBit: 18,
        length: 3,
        type: 'unsigned',
      });
    }

    return this.refreshDerivedProfile();
  }

  private refreshDerivedProfile(): Partial<VehicleProfile> | null {
    const previous = {...this.profile};
    this.profile.platform = detectPlatform(this.seenIds, this.profile);

    if (this.profile.model === 'Unknown' && this.profile.platform === 'model3-highland') {
      this.profile.model = 'Model 3 Highland';
    }

    const changed =
      previous.platform !== this.profile.platform ||
      previous.model !== this.profile.model ||
      previous.drivetrain !== this.profile.drivetrain ||
      previous.chassisType !== this.profile.chassisType ||
      previous.vin !== this.profile.vin;

    return changed ? {...this.profile} : null;
  }
}

function modelFromVin(vin: string): string {
  if (vin.length < 4) {
    return 'Unknown';
  }

  return VIN_MODEL_CODES[vin[3]] ?? 'Unknown';
}

function detectPlatform(
  seenIds: Set<number>,
  profile: VehicleProfile,
): TeslaPlatform {
  const modelCode = profile.vin?.[3];
  if (modelCode === 'Y') {
    return 'modely';
  }
  if (modelCode === 'S') {
    return 'models';
  }
  if (modelCode === 'X') {
    return 'modelx';
  }

  const usesDisTorque = seenIds.has(ID_DIS_TORQUE);
  const usesLegacyRearTorque = seenIds.has(ID_DI_TORQUE);
  const usesFrontTorque = seenIds.has(ID_DIS_FRONT_TORQUE);

  if (usesDisTorque && !usesLegacyRearTorque) {
    return 'model3-highland';
  }

  if (usesLegacyRearTorque || usesFrontTorque) {
    return 'model3';
  }

  if (profile.chassisType === 2) {
    return 'model3-highland';
  }

  if (modelCode === '3') {
    return 'model3';
  }

  return 'unknown';
}

const PLATFORM_LABELS: Record<TeslaPlatform, string | null> = {
  'model3-highland': 'M3 Highland',
  model3: 'Model 3',
  modely: 'Model Y',
  models: 'Model S',
  modelx: 'Model X',
  unknown: null,
};

export function formatVehicleDisplayLabel(
  model: string,
  platform: TeslaPlatform,
): string | null {
  const platformLabel = PLATFORM_LABELS[platform];
  if (platformLabel) {
    return platformLabel;
  }

  return model !== 'Unknown' ? model : null;
}

export const vehicleProfileDetector = new VehicleProfileDetector();

export function resetVehicleProfileDetector(): void {
  Object.assign(vehicleProfileDetector, new VehicleProfileDetector());
}