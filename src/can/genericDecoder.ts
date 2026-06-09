import type {ByteOrder, CustomMessageDef, SignalDef} from './types';
import {makeSignalKey} from './types';

function toSigned(value: number, length: number): number {
  const signBit = 1 << (length - 1);
  if (value & signBit) {
    return value - (1 << length);
  }
  return value;
}

function byteOrderToLittleEndian(byteOrder: ByteOrder): boolean {
  return byteOrder === 'intel';
}

export function readBitsGeneric(
  frame: Uint8Array,
  startBit: number,
  bitLength: number,
  byteOrder: ByteOrder = 'motorola',
): number {
  const isLittleEndian = byteOrderToLittleEndian(byteOrder);
  let value = 0;
  for (let i = 0; i < bitLength; i++) {
    const bitIndex = isLittleEndian
      ? startBit + i
      : startBit + bitLength - 1 - i;
    const byteIndex = Math.floor(bitIndex / 8);
    const bitInByte = bitIndex % 8;
    if (byteIndex >= frame.length) {
      break;
    }
    const bit = (frame[byteIndex] >> bitInByte) & 1;
    value |= bit << i;
  }
  return value;
}

function clampValue(value: number, min?: number, max?: number): number {
  let result = value;
  if (min !== undefined) {
    result = Math.max(result, min);
  }
  if (max !== undefined) {
    result = Math.min(result, max);
  }
  return result;
}

export function decodeGenericSignal(
  frame: Uint8Array,
  sig: SignalDef,
): number | string {
  const byteOrder = sig.byteOrder ?? 'motorola';
  const raw = readBitsGeneric(frame, sig.startBit, sig.bitLength, byteOrder);
  const signed = sig.isSigned ? toSigned(raw, sig.bitLength) : raw;
  const scale = sig.scale ?? 1;
  const offset = sig.offset ?? 0;
  const scaled = clampValue(signed * scale + offset, sig.min, sig.max);

  if (sig.valueTable) {
    const tableKey = Math.round(signed);
    if (tableKey in sig.valueTable) {
      return sig.valueTable[tableKey];
    }
  }

  return scaled;
}

export function decodeCustomMessage(
  def: CustomMessageDef,
  frame: Uint8Array,
): Record<string, number | string> {
  const updates: Record<string, number | string> = {};
  for (const signal of def.signals) {
    const key = makeSignalKey(def.name, signal.name);
    updates[key] = decodeGenericSignal(frame, signal);
  }
  return updates;
}