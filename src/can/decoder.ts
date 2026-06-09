import type {CanFrame, VehicleSignalUpdate} from '../types/can';
import type {CustomMessageDef, CustomSignalValue} from './types';
import {extractSignals} from './bitExtractor';
import {decodeCustomMessage} from './genericDecoder';
import {
  getEnabledCustomMessages,
  getMessageById,
  getDynamicMessageById,
} from './registry';
import {makeSignalKey} from './types';

export interface DecodeBatchResult {
  core: Partial<VehicleSignalUpdate>;
  customSignals: Record<string, Partial<CustomSignalValue>>;
}

export class CanDecoder {
  private customDefs: CustomMessageDef[] = [];

  setCustomMessageDefs(defs: CustomMessageDef[]) {
    this.customDefs = defs.filter(def => def.enabled);
  }

  refreshCustomDefs() {
    this.customDefs = getEnabledCustomMessages();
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
    const definition =
      this.customDefs.find(def => def.id === frame.id) ??
      getDynamicMessageById(frame.id);
    if (!definition || !definition.enabled) {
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
      const coreUpdate = this.decodeFrame(frame);
      if (coreUpdate) {
        Object.assign(core, coreUpdate);
      }

      const customUpdate = this.decodeCustomFrame(frame);
      if (customUpdate) {
        Object.assign(customSignals, customUpdate);
      }
    }

    return {core, customSignals};
  }
}

export const canDecoder = new CanDecoder();