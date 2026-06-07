import type { SignalDefinition } from '../types/can';

function readBits(
  data: Uint8Array,
  startBit: number,
  length: number,
  isLittleEndian: boolean,
): number {
  let value = 0;
  for (let i = 0; i < length; i++) {
    const bitIndex = isLittleEndian ? startBit + i : startBit + length - 1 - i;
    const byteIndex = Math.floor(bitIndex / 8);
    const bitInByte = bitIndex % 8;
    if (byteIndex >= data.length) {
      break;
    }
    const bit = (data[byteIndex] >> bitInByte) & 1;
    value |= bit << i;
  }
  return value;
}

function toSigned(value: number, length: number): number {
  const signBit = 1 << (length - 1);
  if (value & signBit) {
    return value - (1 << length);
  }
  return value;
}

export function extractSignal(
  data: Uint8Array,
  signal: SignalDefinition,
): number {
  const raw = readBits(
    data,
    signal.startBit,
    signal.length,
    signal.isLittleEndian ?? true,
  );
  const signed =
    signal.type === 'signed' ? toSigned(raw, signal.length) : raw;
  const scale = signal.scale ?? 1;
  const offset = signal.offset ?? 0;
  return signed * scale + offset;
}

export function extractSignals(
  data: Uint8Array,
  signals: SignalDefinition[],
): Record<string, number> {
  const values: Record<string, number> = {};
  for (const signal of signals) {
    values[signal.name] = extractSignal(data, signal);
  }
  return values;
}

export function parseGear(raw: number): import('../types/can').Gear {
  switch (raw) {
    case 1:
      return 'P';
    case 2:
      return 'R';
    case 3:
      return 'N';
    case 4:
      return 'D';
    case 7:
      return 'idle';
    default:
      return 'unknown';
  }
}

export function parseDriveState(
  raw: number,
): import('../types/can').DriveState {
  switch (raw) {
    case 0:
      return 'idle';
    case 1:
      return 'charge';
    case 2:
      return 'park';
    case 5:
      return 'driving';
    default:
      return 'unknown';
  }
}