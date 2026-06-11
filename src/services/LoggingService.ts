import {format} from 'date-fns';
import {Platform} from 'react-native';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import type {DecodeBatchResult} from '../can/decoder';
import {
  BATCH_FLUSH_INTERVAL_MS,
  LOGS_ROOT,
  MAX_BATCH_SIZE,
  METADATA_JSON,
  SESSION_JSONL,
  type ConnectionMode,
  type DecodedBatchLogEntry,
  type ExportFormat,
  type LiveLoggingStats,
  type LogEntry,
  type LogSessionMetadata,
  type RawFrameLogEntry,
  type SessionStartEntry,
} from '../config/logging';
import {useSettingsStore} from '../store/useSettingsStore';
import {useVehicleStore} from '../store/useVehicleStore';
import type {CanFrame} from '../types/can';

const APP_VERSION = '0.0.1';

function frameDataToHex(data: Uint8Array): string {
  return Array.from(data)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

function unixTimestamp(): number {
  return Date.now() / 1000;
}

function formatSessionIdPrefix(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

function getConnectionMode(): ConnectionMode {
  const {mockDataMode} = useSettingsStore.getState();
  if (mockDataMode === 'inline') {
    return 'mock-inline';
  }
  if (mockDataMode === 'server') {
    return 'mock-server';
  }
  return 'live';
}

function flattenSignals(
  core: DecodeBatchResult['core'],
  customSignals: DecodeBatchResult['customSignals'],
): Record<string, number | string> {
  const signals: Record<string, number | string> = {};
  for (const [key, value] of Object.entries(core)) {
    if (typeof value === 'number' || typeof value === 'string') {
      signals[key] = value;
    }
  }
  for (const [key, value] of Object.entries(customSignals)) {
    if (value?.value !== undefined) {
      signals[key] = value.value;
    }
  }
  return signals;
}

function csvEscape(value: string | number): string {
  const text = String(value);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

type StatsListener = (stats: LiveLoggingStats) => void;
type ErrorListener = (message: string) => void;

class LoggingService {
  private onStatsUpdate: StatsListener | null = null;
  private onError: ErrorListener | null = null;
  private sessionId: string | null = null;
  private sessionDir: string | null = null;
  private jsonlPath: string | null = null;
  private metadataPath: string | null = null;
  private buffer: LogEntry[] = [];
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private paused = false;
  private rawFrameCount = 0;
  private decodedBatchCount = 0;
  private bytesWritten = 0;
  private sessionStartMs: number | null = null;
  private lastRateSample = {frames: 0, time: Date.now()};

  setStatsListener(listener: StatsListener | null): void {
    this.onStatsUpdate = listener;
  }

  setErrorListener(listener: ErrorListener | null): void {
    this.onError = listener;
  }

  async ensureLogsRoot(): Promise<void> {
    const exists = await RNFS.exists(LOGS_ROOT);
    if (!exists) {
      await RNFS.mkdir(LOGS_ROOT);
    }
  }

  async startSession(): Promise<LogSessionMetadata> {
    await this.ensureLogsRoot();
    await this.flushBuffer(true);

    const settings = useSettingsStore.getState();
    const vehicle = useVehicleStore.getState();
    const now = new Date();
    const sessionId = formatSessionIdPrefix(now);
    const sessionDir = `${LOGS_ROOT}${sessionId}/`;

    await RNFS.mkdir(sessionDir);

    const loadedCustomMessages = settings.customCANMessages
      .filter(message => message.enabled)
      .map(message => `0x${message.id.toString(16).toUpperCase()}_${message.name}`);

    const metadata: LogSessionMetadata = {
      sessionId,
      startTime: now.toISOString(),
      appVersion: APP_VERSION,
      connectionMode: getConnectionMode(),
      adapterHost:
        settings.mockDataMode === 'off' ? settings.connection.host : undefined,
      mockScenario:
        settings.mockDataMode !== 'off' ? settings.mockScenario : undefined,
      loadedCustomMessages,
      vehicleInfo: {
        odometerStart: vehicle.odometerKm,
        gear: vehicle.gear,
        driveState: vehicle.driveState,
        model: vehicle.vehicleModel,
        platform: vehicle.vehiclePlatform,
        drivetrain: vehicle.vehicleDrivetrain,
        vin: vehicle.vehicleVin ?? undefined,
      },
      stats: {
        totalRawFrames: 0,
        totalDecodedBatches: 0,
        durationSec: 0,
        approxSizeBytes: 0,
      },
      incomplete: true,
    };

    this.sessionId = sessionId;
    this.sessionDir = sessionDir;
    this.jsonlPath = `${sessionDir}${SESSION_JSONL}`;
    this.metadataPath = `${sessionDir}${METADATA_JSON}`;
    this.paused = false;
    this.rawFrameCount = 0;
    this.decodedBatchCount = 0;
    this.bytesWritten = 0;
    this.sessionStartMs = Date.now();
    this.lastRateSample = {frames: 0, time: Date.now()};

    await RNFS.writeFile(
      this.metadataPath,
      JSON.stringify(metadata, null, 2),
      'utf8',
    );

    const startEntry: SessionStartEntry = {
      type: 'session_start',
      t: unixTimestamp(),
      appVersion: APP_VERSION,
      connectionMode: metadata.connectionMode,
      adapterHost: metadata.adapterHost,
      mockScenario: metadata.mockScenario,
      loadedCustomMessages,
      vehicleInfo: metadata.vehicleInfo,
    };

    await this.writeEntries([startEntry]);
    this.startFlushTimer();

    return metadata;
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  isActive(): boolean {
    return this.sessionId !== null && !this.paused;
  }

  onCanData(frames: CanFrame[], decoded: DecodeBatchResult): void {
    if (!this.sessionId || this.paused) {
      return;
    }

    const timestamp = unixTimestamp();
    const entries: LogEntry[] = [];

    for (const frame of frames) {
      const rawEntry: RawFrameLogEntry = {
        type: 'raw_frame',
        t: frame.timestamp ? frame.timestamp / 1000 : timestamp,
        id: frame.id,
        data: frameDataToHex(frame.data),
        dlc: frame.data.length,
        dir: 'rx',
      };
      entries.push(rawEntry);
      this.rawFrameCount += 1;
    }

    const signals = flattenSignals(decoded.core, decoded.customSignals);
    if (Object.keys(signals).length > 0) {
      const decodedEntry: DecodedBatchLogEntry = {
        type: 'decoded_batch',
        t: timestamp,
        signals,
      };
      entries.push(decodedEntry);
      this.decodedBatchCount += 1;
    }

    this.buffer.push(...entries);
    if (this.buffer.length >= MAX_BATCH_SIZE) {
      void this.flushBuffer();
    }

    this.updateLiveStats();
  }

  private startFlushTimer(): void {
    this.stopFlushTimer();
    this.flushTimer = setInterval(() => {
      void this.flushBuffer();
    }, BATCH_FLUSH_INTERVAL_MS);
  }

  private stopFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  private updateLiveStats(): void {
    const now = Date.now();
    const elapsedSec =
      this.sessionStartMs !== null ? (now - this.sessionStartMs) / 1000 : 0;
    const rateWindowSec = (now - this.lastRateSample.time) / 1000;
    const framesDelta = this.rawFrameCount - this.lastRateSample.frames;
    const framesPerSec =
      rateWindowSec > 0 ? framesDelta / rateWindowSec : 0;

    if (rateWindowSec >= 1) {
      this.lastRateSample = {frames: this.rawFrameCount, time: now};
    }

    this.onStatsUpdate?.({
      framesLogged: this.rawFrameCount,
      decodedBatches: this.decodedBatchCount,
      bytesWritten: this.bytesWritten,
      startTime: this.sessionStartMs,
      durationSec: elapsedSec,
      framesPerSec,
    });
  }

  private async writeEntries(entries: LogEntry[]): Promise<void> {
    if (!this.jsonlPath || entries.length === 0) {
      return;
    }

    const payload =
      entries.map(entry => JSON.stringify(entry)).join('\n') + '\n';
    await RNFS.appendFile(this.jsonlPath, payload, 'utf8');
    this.bytesWritten += payload.length;
  }

  async flushBuffer(force = false): Promise<void> {
    if (this.buffer.length === 0) {
      return;
    }
    if (!force && this.paused) {
      return;
    }

    const entries = [...this.buffer];
    this.buffer = [];

    try {
      await this.writeEntries(entries);
      this.updateLiveStats();
    } catch (error) {
      console.warn('CAN log flush failed', error);
      this.buffer.unshift(...entries);
      this.paused = true;
      this.onError?.('Logging paused due to storage error');
    }
  }

  async finalizeSession(): Promise<LogSessionMetadata | null> {
    if (!this.sessionId || !this.metadataPath) {
      return null;
    }

    this.stopFlushTimer();
    await this.flushBuffer(true);

    const endTime = new Date();
    const durationSec =
      this.sessionStartMs !== null
        ? (endTime.getTime() - this.sessionStartMs) / 1000
        : 0;

    const stats = {
      totalRawFrames: this.rawFrameCount,
      totalDecodedBatches: this.decodedBatchCount,
      durationSec,
      approxSizeBytes: this.bytesWritten,
    };

    await this.writeEntries([
      {
        type: 'session_end',
        t: unixTimestamp(),
        stats,
      },
    ]);

    const metadata: LogSessionMetadata = {
      ...(await this.readMetadata(this.sessionId)),
      endTime: endTime.toISOString(),
      stats,
      incomplete: false,
    };

    await RNFS.writeFile(
      this.metadataPath,
      JSON.stringify(metadata, null, 2),
      'utf8',
    );

    const finalized = {...metadata};
    this.resetSessionState();
    return finalized;
  }

  private resetSessionState(): void {
    this.sessionId = null;
    this.sessionDir = null;
    this.jsonlPath = null;
    this.metadataPath = null;
    this.buffer = [];
    this.paused = false;
    this.rawFrameCount = 0;
    this.decodedBatchCount = 0;
    this.bytesWritten = 0;
    this.sessionStartMs = null;
  }

  async readMetadata(sessionId: string): Promise<LogSessionMetadata> {
    const path = `${LOGS_ROOT}${sessionId}/${METADATA_JSON}`;
    const content = await RNFS.readFile(path, 'utf8');
    return JSON.parse(content) as LogSessionMetadata;
  }

  getSessionDir(sessionId: string): string {
    return `${LOGS_ROOT}${sessionId}/`;
  }

  async getSessionSize(sessionId: string): Promise<number> {
    const jsonlPath = `${LOGS_ROOT}${sessionId}/${SESSION_JSONL}`;
    const exists = await RNFS.exists(jsonlPath);
    if (!exists) {
      return 0;
    }
    const stat = await RNFS.stat(jsonlPath);
    return Number(stat.size);
  }

  async getTotalStorageBytes(): Promise<number> {
    const sessions = await this.listAllSessions();
    let total = 0;
    for (const session of sessions) {
      total += session.stats.approxSizeBytes;
    }
    if (this.sessionId) {
      total += this.bytesWritten;
    }
    return total;
  }

  async listAllSessions(): Promise<LogSessionMetadata[]> {
    await this.ensureLogsRoot();
    const entries = await RNFS.readDir(LOGS_ROOT);
    const sessions: LogSessionMetadata[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const metadataPath = `${entry.path}/${METADATA_JSON}`;
      const exists = await RNFS.exists(metadataPath);
      if (!exists) {
        continue;
      }
      try {
        const content = await RNFS.readFile(metadataPath, 'utf8');
        const metadata = JSON.parse(content) as LogSessionMetadata;
        if (!metadata.stats.approxSizeBytes) {
          metadata.stats.approxSizeBytes = await this.getSessionSize(
            metadata.sessionId,
          );
        }
        sessions.push(metadata);
      } catch (error) {
        console.warn('Skipping corrupt log session', entry.name, error);
      }
    }

    return sessions.sort(
      (a, b) =>
        new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
    );
  }

  async recoverIncompleteSession(): Promise<LogSessionMetadata | null> {
    const sessions = await this.listAllSessions();
    const incomplete = sessions.find(
      session => session.incomplete || !session.endTime,
    );
    if (!incomplete) {
      return null;
    }

    this.sessionId = incomplete.sessionId;
    this.sessionDir = this.getSessionDir(incomplete.sessionId);
    this.jsonlPath = `${this.sessionDir}${SESSION_JSONL}`;
    this.metadataPath = `${this.sessionDir}${METADATA_JSON}`;
    this.paused = true;
    this.sessionStartMs = new Date(incomplete.startTime).getTime();
    this.rawFrameCount = incomplete.stats.totalRawFrames;
    this.decodedBatchCount = incomplete.stats.totalDecodedBatches;
    this.bytesWritten = incomplete.stats.approxSizeBytes;
    this.lastRateSample = {frames: this.rawFrameCount, time: Date.now()};

    return incomplete;
  }

  async deleteSessionFiles(sessionId: string): Promise<void> {
    const dir = this.getSessionDir(sessionId);
    const exists = await RNFS.exists(dir);
    if (exists) {
      await RNFS.unlink(dir);
    }
  }

  async deleteAllSessions(): Promise<void> {
    await this.ensureLogsRoot();
    const entries = await RNFS.readDir(LOGS_ROOT);
    for (const entry of entries) {
      if (entry.isDirectory()) {
        await RNFS.unlink(entry.path);
      }
    }
    this.resetSessionState();
  }

  async exportSession(
    sessionId: string,
    format: ExportFormat,
  ): Promise<string> {
    const sessionDir = this.getSessionDir(sessionId);
    const sourcePath = `${sessionDir}${SESSION_JSONL}`;
    const exists = await RNFS.exists(sourcePath);
    if (!exists) {
      throw new Error('Session log file not found');
    }

    const exportDir = `${RNFS.CachesDirectoryPath}/can_log_exports`;
    const exportDirExists = await RNFS.exists(exportDir);
    if (!exportDirExists) {
      await RNFS.mkdir(exportDir);
    }

    if (format === 'jsonl') {
      const dest = `${exportDir}/${sessionId}.jsonl`;
      const content = await RNFS.readFile(sourcePath, 'utf8');
      await RNFS.writeFile(dest, content, 'utf8');
      return dest;
    }

    const lines = (await RNFS.readFile(sourcePath, 'utf8'))
      .split('\n')
      .filter(Boolean);

    if (format === 'csv') {
      const dest = `${exportDir}/${sessionId}_signals.csv`;
      await RNFS.writeFile(dest, this.buildCsv(lines), 'utf8');
      return dest;
    }

    const dest = `${exportDir}/${sessionId}.asc`;
    await RNFS.writeFile(dest, this.buildAsc(lines, sessionId), 'utf8');
    return dest;
  }

  async shareExportedFile(path: string, format: ExportFormat): Promise<void> {
    const mimeTypes: Record<ExportFormat, string> = {
      jsonl: 'application/jsonl',
      csv: 'text/csv',
      asc: 'text/plain',
    };
    const filename = path.split('/').pop() ?? 'can_log';

    await Share.open({
      url: Platform.OS === 'android' ? `file://${path}` : path,
      type: mimeTypes[format],
      filename,
      failOnCancel: false,
    });
  }

  private buildCsv(lines: string[]): string {
    const batches: DecodedBatchLogEntry[] = [];
    for (const line of lines) {
      try {
        const entry = JSON.parse(line) as LogEntry;
        if (entry.type === 'decoded_batch') {
          batches.push(entry);
        }
      } catch {
        // skip malformed lines
      }
    }

    if (batches.length === 0) {
      return 'timestamp\n';
    }

    const columns = new Set<string>();
    for (const batch of batches) {
      for (const key of Object.keys(batch.signals)) {
        columns.add(key);
      }
    }

    const sortedColumns = [...columns].sort();
    const header = ['timestamp', ...sortedColumns].join(',');
    const rows = batches.map(batch => {
      const values = sortedColumns.map(column => {
        const value = batch.signals[column];
        return value === undefined ? '' : csvEscape(value);
      });
      return [batch.t, ...values].join(',');
    });

    return [header, ...rows].join('\n');
  }

  private buildAsc(lines: string[], sessionId: string): string {
    const rawFrames: RawFrameLogEntry[] = [];
    for (const line of lines) {
      try {
        const entry = JSON.parse(line) as LogEntry;
        if (entry.type === 'raw_frame') {
          rawFrames.push(entry);
        }
      } catch {
        // skip malformed lines
      }
    }

    const headerDate = format(new Date(), 'EEE MMM dd hh:mm:ss a yyyy');
    const rows = rawFrames.map(frame => {
      const bytes = frame.data.match(/.{1,2}/g) ?? [];
      const paddedId = frame.id.toString(16).toUpperCase().padStart(3, ' ');
      return `   ${frame.t.toFixed(6)} 1  ${paddedId}             Rx   d ${frame.dlc} ${bytes.join(' ')}`;
    });

    return [
      `date ${headerDate}`,
      'base hex timestamps absolute',
      'internal events logged',
      '// VoltSentinel CAN Log Export',
      `// session ${sessionId}`,
      '// version 11.0.0',
      ...rows,
    ].join('\n');
  }
}

export const loggingService = new LoggingService();