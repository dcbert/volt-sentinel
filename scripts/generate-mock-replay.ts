/**
 * Generate a small, synthetic CAN session log for tests and mock replay.
 * No real vehicle data — safe to commit publicly.
 */
import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {generateMockFrames} from '../src/mock/vehicleSimulator';

const OUTPUT = path.join(process.cwd(), 'examples/mock-drive-session.jsonl');
const TICKS = 240;
const MS_PER_TICK = 50;

function bytesToHex(data: Uint8Array): string {
  return [...data].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

const lines: string[] = [];
const startT = 1_700_000_000;

lines.push(
  JSON.stringify({
    type: 'session_start',
    t: startT,
    appVersion: '0.0.1',
    connectionMode: 'mock-inline',
    mockScenario: 'driving',
    loadedCustomMessages: [],
    vehicleInfo: {
      odometerStart: 12345.6,
      gear: 'D',
      driveState: 'driving',
    },
  }),
);

let t = startT;
for (let tick = 0; tick < TICKS; tick += 1) {
  t += MS_PER_TICK / 1000;
  const frames = generateMockFrames(tick, 'driving');
  for (const frame of frames) {
    lines.push(
      JSON.stringify({
        type: 'raw_frame',
        t,
        id: frame.id,
        data: bytesToHex(frame.data),
        dlc: frame.data.length,
        dir: 'rx',
      }),
    );
  }
}

writeFileSync(OUTPUT, `${lines.join('\n')}\n`, 'utf8');
console.log(`Wrote ${lines.length} lines to ${OUTPUT}`);