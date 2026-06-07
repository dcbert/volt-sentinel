import {canDecoder} from '../src/can/decoder';
import {packPandaAck, packPandaBatch} from '../src/mock/packPandaFrame';
import {generateMockFrames} from '../src/mock/vehicleSimulator';
import {parsePandaPacket} from '../src/services/pandaProtocol';

describe('mock simulator', () => {
  it('generates decodable driving frames', () => {
    const frames = generateMockFrames(42, 'driving');
    const update = canDecoder.decodeBatch(frames);

    expect(update.speedKph).toBeGreaterThan(0);
    expect(update.socUi).toBeGreaterThan(10);
    expect(update.gear).toBe('D');
    expect(update.rearPowerKw).toBeDefined();
  });

  it('packs frames into a valid Panda batch', () => {
    const frames = generateMockFrames(1, 'charging');
    const batch = packPandaBatch(frames);
    const parsed = parsePandaPacket(batch);

    expect(parsed.length).toBe(frames.length);
    expect(parsed[0]?.id).toBe(0x257);
  });

  it('creates a Panda ACK frame', () => {
    const ack = packPandaAck();
    const parsed = parsePandaPacket(ack);

    expect(parsed[0]?.busId).toBe(15);
    expect(parsed[0]?.id).toBe(6);
  });
});