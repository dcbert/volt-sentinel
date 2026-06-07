import type { CanFrame } from '../types/can';

const FRAME_SIZE = 16;

export function packPandaFrame(
  frameId: number,
  busId: number,
  data: number[] | Uint8Array,
): Uint8Array {
  const payload = data instanceof Uint8Array ? data : Uint8Array.from(data);
  const frame = new Uint8Array(FRAME_SIZE);
  const header0 = frameId << 21;
  const header1 = (busId << 4) | payload.length;

  frame[0] = header0 & 0xff;
  frame[1] = (header0 >> 8) & 0xff;
  frame[2] = (header0 >> 16) & 0xff;
  frame[3] = (header0 >> 24) & 0xff;
  frame[4] = header1 & 0xff;
  frame[5] = (header1 >> 8) & 0xff;
  frame[6] = (header1 >> 16) & 0xff;
  frame[7] = (header1 >> 24) & 0xff;
  frame.set(payload.subarray(0, 8), 8);

  return frame;
}

export function packPandaAck(): Uint8Array {
  return packPandaFrame(6, 15, []);
}

export function packPandaBatch(frames: CanFrame[]): Uint8Array {
  const parts = frames.map(frame =>
    packPandaFrame(frame.id, frame.busId, frame.data),
  );
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const batch = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    batch.set(part, offset);
    offset += part.length;
  }
  return batch;
}