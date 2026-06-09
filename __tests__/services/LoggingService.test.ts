import RNFS from 'react-native-fs';
import {loggingService} from '../../src/services/LoggingService';
import {useSettingsStore} from '../../src/store/useSettingsStore';

const mockFiles = new Map<string, string>();
const mockDirs = new Set<string>();

function resetFs() {
  mockFiles.clear();
  mockDirs.clear();
  mockDirs.add('/documents/can_logs/');
}

beforeEach(() => {
  resetFs();
  loggingService.setStatsListener(null);
  loggingService.setErrorListener(null);

  (RNFS.exists as jest.Mock).mockImplementation(async (path: string) =>
    mockFiles.has(path) || mockDirs.has(path),
  );
  (RNFS.mkdir as jest.Mock).mockImplementation(async (path: string) => {
    mockDirs.add(path.endsWith('/') ? path : `${path}/`);
    return undefined;
  });
  (RNFS.writeFile as jest.Mock).mockImplementation(
    async (path: string, content: string) => {
      mockFiles.set(path, content);
      return undefined;
    },
  );
  (RNFS.appendFile as jest.Mock).mockImplementation(
    async (path: string, content: string) => {
      mockFiles.set(path, `${mockFiles.get(path) ?? ''}${content}`);
      return undefined;
    },
  );
  (RNFS.readFile as jest.Mock).mockImplementation(async (path: string) => {
    if (!mockFiles.has(path)) {
      throw new Error(`Missing file ${path}`);
    }
    return mockFiles.get(path)!;
  });
  (RNFS.readDir as jest.Mock).mockImplementation(async (path: string) => {
    const prefix = path.endsWith('/') ? path : `${path}/`;
    const children = new Map<string, {isDirectory: () => boolean}>();
    for (const dir of mockDirs) {
      if (dir.startsWith(prefix) && dir !== prefix) {
        const remainder = dir.slice(prefix.length);
        const name = remainder.split('/')[0];
        if (name) {
          children.set(name, {isDirectory: () => true});
        }
      }
    }
    return [...children.entries()].map(([name]) => ({
      name,
      path: `${prefix}${name}`,
      isDirectory: () => true,
    }));
  });
  (RNFS.stat as jest.Mock).mockImplementation(async (path: string) => ({
    size: (mockFiles.get(path) ?? '').length,
  }));
  (RNFS.unlink as jest.Mock).mockImplementation(async (path: string) => {
    mockFiles.delete(path);
    mockDirs.delete(path.endsWith('/') ? path : `${path}/`);
    return undefined;
  });

  useSettingsStore.setState({
    mockDataMode: 'inline',
    mockScenario: 'driving',
    customCANMessages: [],
    connection: {host: '192.168.4.1', port: 1338},
  });
});

describe('LoggingService', () => {
  it('creates a session with session_start JSONL entry', async () => {
    const session = await loggingService.startSession();
    expect(session.sessionId).toMatch(/^\d{4}-\d{2}-\d{2}T\d{6}Z$/);
    expect(session.incomplete).toBe(true);

    const jsonlPath = `/documents/can_logs/${session.sessionId}/session.jsonl`;
    const content = mockFiles.get(jsonlPath) ?? '';
    const firstLine = content.trim().split('\n')[0];
    const entry = JSON.parse(firstLine);
    expect(entry.type).toBe('session_start');
    expect(entry.connectionMode).toBe('mock-inline');
  });

  it('appends raw frames and decoded batches', async () => {
    await loggingService.startSession();

    loggingService.onCanData(
      [
        {
          busId: 0,
          id: 0x257,
          data: new Uint8Array([0x0a, 0x1b, 0x2c, 0x3d, 0x4e, 0x5f, 0x60, 0x71]),
          timestamp: Date.now(),
        },
      ],
      {
        core: {speedKph: 87.4},
        customSignals: {},
      },
    );

    await loggingService.flushBuffer(true);

    const sessions = await loggingService.listAllSessions();
    const jsonl = mockFiles.get(
      `/documents/can_logs/${sessions[0].sessionId}/session.jsonl`,
    )!;
    expect(jsonl).toContain('"type":"raw_frame"');
    expect(jsonl).toContain('"type":"decoded_batch"');
    expect(jsonl).toContain('"speedKph":87.4');
  });

  it('exports decoded signals as CSV', async () => {
    const session = await loggingService.startSession();
    loggingService.onCanData(
      [{busId: 0, id: 1, data: new Uint8Array([1, 2]), timestamp: Date.now()}],
      {core: {speedKph: 50, socUi: 80}, customSignals: {}},
    );
    await loggingService.finalizeSession();

    const csvPath = await loggingService.exportSession(session.sessionId, 'csv');
    const csv = mockFiles.get(csvPath)!;
    expect(csv).toContain('timestamp,socUi,speedKph');
    expect(csv).toContain('50');
    expect(csv).toContain('80');
  });

  it('exports raw frames as ASC', async () => {
    const session = await loggingService.startSession();
    loggingService.onCanData(
      [{busId: 0, id: 599, data: new Uint8Array([0x0a, 0x1b]), timestamp: Date.now()}],
      {core: {}, customSignals: {}},
    );
    await loggingService.finalizeSession();

    const ascPath = await loggingService.exportSession(session.sessionId, 'asc');
    const asc = mockFiles.get(ascPath)!;
    expect(asc).toContain('base hex timestamps absolute');
    expect(asc).toContain('Rx');
    expect(asc).toContain('0a 1b');
  });
});