import type {CanFrame, VehicleSignalUpdate} from '../types/can';
import type {CustomMessageDef, CustomSignalValue} from './types';
import {extractSignals} from './bitExtractor';
import {decodeCustomMessage} from './genericDecoder';
import {
  CAN_MESSAGE_REGISTRY,
  getEnabledDynamicMessageById,
  getMessageById,
} from './registry';
import {makeSignalKey} from './types';
import {resetVehicleProfileDetector, vehicleProfileDetector} from './vehicleProfile';

export {resetVehicleProfileDetector};

export interface DecodeBatchResult {
  core: Partial<VehicleSignalUpdate>;
  customSignals: Record<string, Partial<CustomSignalValue>>;
}

export class CanDecoder {
  /**
   * Registry is the source of truth for dynamic defs.
   * Kept for backward compatibility with existing callers.
   */
  setCustomMessageDefs(_defs: CustomMessageDef[]) {
    // no-op
  }

  /** @see setCustomMessageDefs */
  refreshCustomDefs() {
    // no-op
  }

  decodeFrame(frame: CanFrame): Partial<VehicleSignalUpdate> | null {
    const definition = getMessageById(frame.id);
    if (!definition) {
      return null;
    }

    const values = extractSignals(frame.data, definition.signals);
    return definition.apply(values);
  }

  decodeCustomFrame(
    frame: CanFrame,
  ): Record<string, Partial<CustomSignalValue>> | null {
    const definition = getEnabledDynamicMessageById(frame.id);
    if (!definition) {
      return null;
    }

    const decoded = decodeCustomMessage(definition, frame.data);
    const timestamp = Date.now();
    const updates: Record<string, Partial<CustomSignalValue>> = {};

    for (const signal of definition.signals) {
      const key = makeSignalKey(definition.name, signal.name);
      updates[key] = {
        value: decoded[key],
        unit: signal.unit,
        lastUpdate: timestamp,
        messageId: definition.id,
        messageName: definition.name,
        precision: signal.precision,
      };
    }

    return updates;
  }

  decodeBatch(frames: CanFrame[]): DecodeBatchResult {
    const core: Partial<VehicleSignalUpdate> = {};
    const customSignals: Record<string, Partial<CustomSignalValue>> = {};

    for (const frame of frames) {
      vehicleProfileDetector.observeFrame(frame);

      if (CAN_MESSAGE_REGISTRY.has(frame.id)) {
        const coreUpdate = this.decodeFrame(frame);
        if (coreUpdate) {
          Object.assign(core, coreUpdate);
        }
        continue;
      }

      const customUpdate = this.decodeCustomFrame(frame);
      if (customUpdate) {
        Object.assign(customSignals, customUpdate);
      }
    }

    const profile = vehicleProfileDetector.getProfile();
    if (profile.model !== 'Unknown') {
      core.vehicleModel = profile.model;
    }
    if (profile.platform !== 'unknown') {
      core.vehiclePlatform = profile.platform;
    }
    if (profile.drivetrain !== 'unknown') {
      core.vehicleDrivetrain = profile.drivetrain;
    }
    if (profile.vin) {
      core.vehicleVin = profile.vin;
    }

    return {core, customSignals};
  }
}

export const canDecoder = new CanDecoder();