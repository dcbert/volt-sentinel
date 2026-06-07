import {canDecoder} from '../src/can/decoder';
import type {CanFrame} from '../src/types/can';

function frame(id: number, bytes: number[]): CanFrame {
  return {
    busId: 0,
    id,
    data: Uint8Array.from(bytes),
    timestamp: Date.now(),
  };
}

describe('canDecoder', () => {
  it('decodes vehicle speed from 0x257', () => {
    const data = new Array(8).fill(0);
    const speedKph = 65;
    const raw = Math.round((speedKph + 40) / 0.08);
    for (let i = 0; i < 12; i++) {
      const bitIndex = 12 + i;
      const byteIndex = Math.floor(bitIndex / 8);
      const bitInByte = bitIndex % 8;
      if ((raw >> i) & 1) {
        data[byteIndex] |= 1 << bitInByte;
      }
    }

    const result = canDecoder.decodeFrame(frame(0x257, data));
    expect(result?.speedKph).toBeCloseTo(speedKph, 0);
  });

  it('decodes gear from 0x118', () => {
    const data = new Array(8).fill(0);
    data[2] = 0x80;
    const result = canDecoder.decodeFrame(frame(0x118, data));
    expect(result?.gear).toBe('D');
  });
});