import type { DecodeBatchResult } from '../can/decoder';
import type { CustomSignalValue } from '../can/types';
import { useVehicleStore } from '../store/useVehicleStore';
import type { VehicleSignalUpdate } from '../types/can';

const UI_FLUSH_MS = 40;

let pendingCore: Partial<VehicleSignalUpdate> = {};
let pendingCustom: Record<string, Partial<CustomSignalValue>> = {};
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function flushPending() {
  flushTimer = null;
  const core = pendingCore;
  const customSignals = pendingCustom;
  pendingCore = {};
  pendingCustom = {};

  if (
    Object.keys(core).length === 0 &&
    Object.keys(customSignals).length === 0
  ) {
    return;
  }

  useVehicleStore.getState().applyCanBatch({core, customSignals});
}

export function ingestDecoded(decoded: DecodeBatchResult): void {
  Object.assign(pendingCore, decoded.core);
  Object.assign(pendingCustom, decoded.customSignals);

  if (!flushTimer) {
    flushTimer = setTimeout(flushPending, UI_FLUSH_MS);
  }
}

export function resetCanIngest(): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  pendingCore = {};
  pendingCustom = {};
}