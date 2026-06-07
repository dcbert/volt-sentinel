import type { CanFrame, VehicleSignalUpdate } from '../types/can';
import {extractSignals} from './bitExtractor';
import {getMessageById} from './registry';

export class CanDecoder {
  decodeFrame(frame: CanFrame): Partial<VehicleSignalUpdate> | null {
    const definition = getMessageById(frame.id);
    if (!definition) {
      return null;
    }

    const values = extractSignals(frame.data, definition.signals);
    return definition.apply(values);
  }

  decodeBatch(frames: CanFrame[]): Partial<VehicleSignalUpdate> {
    const merged: Partial<VehicleSignalUpdate> = {};
    for (const frame of frames) {
      const update = this.decodeFrame(frame);
      if (update) {
        Object.assign(merged, update);
      }
    }
    return merged;
  }
}

export const canDecoder = new CanDecoder();