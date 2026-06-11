import RNFS from 'react-native-fs';

export const LOGS_ROOT = `${RNFS.DocumentDirectoryPath}/can_logs/`;
export const SESSION_JSONL = 'session.jsonl';
export const METADATA_JSON = 'metadata.json';

export const BATCH_FLUSH_INTERVAL_MS = 400;
export const MAX_BATCH_SIZE = 150;
export const MAX_SESSIONS_TO_KEEP = 50;
export const STORAGE_WARNING_BYTES = 500 * 1024 * 1024;

export type ConnectionMode = 'live' | 'mock-inline' | 'mock-server';

export type LogEntryType =
  | 'session_start'
  | 'session_end'
  | 'raw_frame'
  | 'decoded_batch';

export interface SessionStats {
  totalRawFrames: number;
  totalDecodedBatches: number;
  durationSec: number;
  approxSizeBytes: number;
}

export interface LogSessionMetadata {
  sessionId: string;
  startTime: string;
  endTime?: string;
  appVersion: string;
  connectionMode: ConnectionMode;
  adapterHost?: string;
  mockScenario?: string;
  loadedCustomMessages: string[];
  vehicleInfo?: {
    odometerStart?: number;
    gear?: string;
    driveState?: string;
    model?: string;
    platform?: string;
    drivetrain?: string;
    vin?: string;
  };
  stats: SessionStats;
  incomplete?: boolean;
}

export interface SessionStartEntry {
  type: 'session_start';
  t: number;
  appVersion: string;
  connectionMode: ConnectionMode;
  adapterHost?: string;
  mockScenario?: string;
  loadedCustomMessages: string[];
  vehicleInfo?: LogSessionMetadata['vehicleInfo'];
}

export interface SessionEndEntry {
  type: 'session_end';
  t: number;
  stats: SessionStats;
}

export interface RawFrameLogEntry {
  type: 'raw_frame';
  t: number;
  id: number;
  data: string;
  dlc: number;
  dir: 'rx';
}

export interface DecodedBatchLogEntry {
  type: 'decoded_batch';
  t: number;
  signals: Record<string, number | string>;
}

export type LogEntry =
  | SessionStartEntry
  | SessionEndEntry
  | RawFrameLogEntry
  | DecodedBatchLogEntry;

export type ExportFormat = 'jsonl' | 'csv' | 'asc';

export interface LiveLoggingStats {
  framesLogged: number;
  decodedBatches: number;
  bytesWritten: number;
  startTime: number | null;
  durationSec: number;
  framesPerSec: number;
}

export const EMPTY_LIVE_STATS: LiveLoggingStats = {
  framesLogged: 0,
  decodedBatches: 0,
  bytesWritten: 0,
  startTime: null,
  durationSec: 0,
  framesPerSec: 0,
};