import {canDecoder} from '../src/can/decoder';
import {packPandaBatch} from '../src/mock/packPandaFrame';
import {
  loadSessionReplay,
  parseSessionReplayJsonl,
} from '../src/mock/sessionReplay';
import {parsePandaPacket} from '../src/services/pandaProtocol';
import path from 'node:path';

const REPLAY_FILE = path.join(
  process.cwd(),
  'examples/drive-highland-export.jsonl',
);

describe('session replay', () => {
  it('parses raw frames into timed batches from a jsonl snippet', () => {
    const snippet = [
      '{"type":"session_start","t":100,"appVersion":"0.0.1","connectionMode":"live","loadedCustomMessages":[],"vehicleInfo":{"gear":"D"}}',
      '{"type":"raw_frame","t":100.01,"id":599,"data":"97004f3e","dlc":4,"dir":"rx"}',
      '{"type":"raw_frame","t":100.02,"id":257,"data":"5503a80680c112aa","dlc":8,"dir":"rx"}',
      '{"type":"decoded_batch","t":100.03,"signals":{"speedKph":61.12}}',
      '{"type":"raw_frame","t":100.05,"id":599,"data":"97004f3f","dlc":4,"dir":"rx"}',
      '{"type":"decoded_batch","t":100.08,"signals":{"speedKph":62}}',
    ].join('\n');

    const replay = parseSessionReplayJsonl(snippet);

    expect(replay.totalRawFrames).toBe(3);
    expect(replay.totalBatches).toBe(2);
    expect(replay.batches[0].frames).toHaveLength(2);
    expect(replay.batches[0].delaySincePrevMs).toBe(0);
    expect(replay.batches[1].delaySincePrevMs).toBe(50);
    expect(replay.vehicleInfo?.gear).toBe('D');
  });

  it('loads the highland export and produces decodable replay batches', () => {
    const replay = loadSessionReplay(REPLAY_FILE);

    expect(replay.totalRawFrames).toBeGreaterThan(100_000);
    expect(replay.totalBatches).toBeGreaterThan(8_000);
    expect(replay.durationSec).toBeGreaterThan(200);

    const firstBatch = replay.batches[0];
    const batch = packPandaBatch(firstBatch.frames);
    const parsed = parsePandaPacket(batch);
    const {core} = canDecoder.decodeBatch(parsed);

    expect(parsed.length).toBe(firstBatch.frames.length);
    expect(core.speedKph).toBeGreaterThan(0);
    expect(core.gear).toBe('D');
  });
});