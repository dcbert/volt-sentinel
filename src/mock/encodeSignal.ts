export function encodeUnsigned(
  startBit: number,
  length: number,
  rawValue: number,
  data: number[],
): void {
  const masked = rawValue & ((1 << length) - 1);
  writeBits(startBit, length, masked, data);
}

export function encodeSigned(
  startBit: number,
  length: number,
  rawValue: number,
  data: number[],
): void {
  const max = 1 << (length - 1);
  const min = -max;
  const clamped = Math.max(min, Math.min(max - 1, Math.round(rawValue)));
  const encoded = clamped < 0 ? (1 << length) + clamped : clamped;
  writeBits(startBit, length, encoded, data);
}

export function encodePhysical(
  startBit: number,
  length: number,
  value: number,
  scale: number,
  offset: number,
  signed: boolean,
  data: number[],
): void {
  const raw = Math.round((value - offset) / scale);
  if (signed) {
    encodeSigned(startBit, length, raw, data);
  } else {
    encodeUnsigned(startBit, length, raw, data);
  }
}

function writeBits(
  startBit: number,
  length: number,
  value: number,
  data: number[],
): void {
  for (let i = 0; i < length; i++) {
    const bitIndex = startBit + i;
    const byteIndex = Math.floor(bitIndex / 8);
    const bitInByte = bitIndex % 8;
    const bit = (value >> i) & 1;
    data[byteIndex] = (data[byteIndex] ?? 0) | (bit << bitInByte);
  }
}

export function emptyFrameData(length = 8): number[] {
  return new Array(length).fill(0);
}