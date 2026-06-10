import {readFileSync} from 'node:fs';
import type {CanFrame} from '../types/can';
import type {LogEntry, RawFrameLogEntry} from '../config/logging';

export interface ReplayBatch {
  frames: CanFrame[];
  delaySincePrevMs: number;
}

export interface SessionReplayData {
  sourcePath: string;
  sessionStartT: number;
  durationSec: number;
  totalRawFrames: number;
  totalBatches: number;
  vehicleInfo?: {
    odometerStart?: number;
    gear?: string;
    driveState?: string;
  };
  batches: ReplayBatch[];
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function rawFrameToCanFrame(entry: RawFrameLogEntry): CanFrame {
  return {
    busId: 0,
    id: entry.id,
    data: hexToBytes(entry.data),
    timestamp: entry.t * 1000,
  };
}

export function parseSessionReplayJsonl(content: string): SessionReplayData {
  const batches: ReplayBatch[] = [];
  let pending: CanFrame[] = [];
  let sessionStartT = 0;
  let lastBatchT: number | null = null;
  let totalRawFrames = 0;
  let vehicleInfo: SessionReplayData['vehicleInfo'];
  let lastFrameT = sessionStartT;

  for (const line of content.trim().split('\n')) {
    if (!line) {
      continue;
    }

    const entry = JSON.parse(line) as LogEntry;

    if (entry.type === 'session_start') {
      sessionStartT = entry.t;
      lastFrameT = entry.t;
      vehicleInfo = entry.vehicleInfo;
      continue;
    }

    if (entry.type === 'raw_frame') {
      pending.push(rawFrameToCanFrame(entry));
      totalRawFrames += 1;
      lastFrameT = entry.t;
      continue;
    }

    if (entry.type === 'decoded_batch' && pending.length > 0) {
      const delaySincePrevMs =
        lastBatchT === null
          ? 0
          : Math.max(1, Math.round((entry.t - lastBatchT) * 1000));

      batches.push({
        frames: pending,
        delaySincePrevMs,
      });
      pending = [];
      lastBatchT = entry.t;
    }
  }

  if (pending.length > 0) {
    batches.push({
      frames: pending,
      delaySincePrevMs: lastBatchT === null ? 0 : 24,
    });
  }

  return {
    sourcePath: '',
    sessionStartT,
    durationSec: Math.max(0, lastFrameT - sessionStartT),
    totalRawFrames,
    totalBatches: batches.length,
    vehicleInfo,
    batches,
  };
}

export function loadSessionReplay(filePath: string): SessionReplayData {
  const content = readFileSync(filePath, 'utf8');
  const replay = parseSessionReplayJsonl(content);
  replay.sourcePath = filePath;
  return replay;
}