import type { CanFrame } from '../types/can';
import {
  asciiBytes,
  concatBytes,
  createByteArray,
  readUInt32LE,
} from '../utils/bytes';

const FRAME_SIZE = 16;

export function buildKeepAlivePacket(): Uint8Array {
  return asciiBytes('ehllo');
}

export function buildSubscribePacket(canIds: number[]): Uint8Array[] {
  const packets: Uint8Array[] = [];
  let current = createByteArray([0x0f]);

  for (const frameId of canIds) {
    if (current.length > 1 + 3 * 42) {
      packets.push(current);
      current = createByteArray([0x0f]);
    }
    current = concatBytes(
      current,
      createByteArray([0xff, (frameId >> 8) & 0xff, frameId & 0xff]),
    );
  }

  if (current.length > 1) {
    packets.push(current);
  }

  return packets;
}

export function parsePandaPacket(buffer: Uint8Array): CanFrame[] {
  if (buffer.length % FRAME_SIZE !== 0 || buffer.length === 0) {
    return [];
  }

  const frames: CanFrame[] = [];
  const timestamp = Date.now();

  for (let offset = 0; offset < buffer.length; offset += FRAME_SIZE) {
    const frame = parseSingleFrame(buffer, offset, timestamp);
    if (frame) {
      frames.push(frame);
    }
  }

  return frames;
}

function parseSingleFrame(
  buffer: Uint8Array,
  offset: number,
  timestamp: number,
): CanFrame | null {
  const header0 = readUInt32LE(buffer, offset);
  const header1 = readUInt32LE(buffer, offset + 4);
  const frameId = header0 >>> 21;
  const frameLength = header1 & 0x0f;
  const frameBusId = header1 >>> 4;

  if (frameId === 0) {
    return null;
  }

  if (frameBusId === 15 && frameId === 6) {
    return {
      busId: frameBusId,
      id: frameId,
      data: new Uint8Array(0),
      timestamp,
    };
  }

  if (frameLength < 1 || frameLength > 8) {
    return null;
  }

  const data = buffer.subarray(offset + 8, offset + 8 + frameLength);

  return {
    busId: frameBusId,
    id: frameId,
    data: Uint8Array.from(data),
    timestamp,
  };
}

export function isPandaAck(frame: CanFrame): boolean {
  return frame.busId === 15 && frame.id === 6;
}