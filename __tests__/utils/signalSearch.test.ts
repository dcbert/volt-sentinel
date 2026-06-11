import type {SignalOption} from '../../src/can/registry';
import {
  filterSignalOptions,
  getActiveCustomSignalKeys,
} from '../../src/utils/signalSearch';

const options: SignalOption[] = [
  {
    key: 'speedKph',
    label: 'Speed (kph)',
    source: 'core',
  },
  {
    key: 'BatteryTemp_temp',
    label: 'BatteryTemp · temp',
    source: 'custom',
    messageName: 'BatteryTemp',
    category: 'thermal',
  },
  {
    key: 'DriveState_gear',
    label: 'DriveState · gear',
    source: 'custom',
    messageName: 'DriveState',
  },
];

describe('filterSignalOptions', () => {
  it('filters by source', () => {
    const result = filterSignalOptions(
      options,
      '',
      'custom',
      'all',
      new Set(),
    );
    expect(result).toHaveLength(2);
    expect(result.every(option => option.source === 'custom')).toBe(true);
  });

  it('filters by pinned state', () => {
    const monitored = new Set(['BatteryTemp_temp']);
    const pinned = filterSignalOptions(
      options,
      '',
      'all',
      'added',
      monitored,
    );
    expect(pinned).toHaveLength(1);
    expect(pinned[0].key).toBe('BatteryTemp_temp');

    const unpinned = filterSignalOptions(
      options,
      '',
      'all',
      'not-added',
      monitored,
    );
    expect(unpinned).toHaveLength(2);
  });

  it('filters custom signals by live activity', () => {
    const activeKeys = new Set(['BatteryTemp_temp']);

    const live = filterSignalOptions(
      options,
      '',
      'custom',
      'all',
      new Set(),
      'active',
      activeKeys,
    );
    expect(live).toHaveLength(1);
    expect(live[0].key).toBe('BatteryTemp_temp');

    const notSeen = filterSignalOptions(
      options,
      '',
      'custom',
      'all',
      new Set(),
      'inactive',
      activeKeys,
    );
    expect(notSeen).toHaveLength(1);
    expect(notSeen[0].key).toBe('DriveState_gear');
  });

  it('does not apply activity filter to core signals', () => {
    const result = filterSignalOptions(
      options,
      '',
      'all',
      'all',
      new Set(),
      'active',
      new Set(['BatteryTemp_temp']),
    );
    expect(result.map(option => option.key)).toEqual([
      'speedKph',
      'BatteryTemp_temp',
    ]);
  });

  it('collects active custom signal keys from live values', () => {
    const keys = getActiveCustomSignalKeys({
      BatteryTemp_temp: {
        value: 24.5,
        lastUpdate: Date.now(),
        messageId: 0x123,
        messageName: 'BatteryTemp',
      },
      DriveState_gear: {
        value: 'D',
        lastUpdate: Date.now(),
        messageId: 0x456,
        messageName: 'DriveState',
      } as {
        value: string;
        lastUpdate: number;
        messageId: number;
        messageName: string;
      },
    });

    expect(keys).toEqual(new Set(['BatteryTemp_temp']));
  });

  it('filters by search query across key, label, and message', () => {
    const byMessage = filterSignalOptions(
      options,
      'drivest',
      'all',
      'all',
      new Set(),
    );
    expect(byMessage).toHaveLength(1);
    expect(byMessage[0].key).toBe('DriveState_gear');

    const byCategory = filterSignalOptions(
      options,
      'thermal',
      'all',
      'all',
      new Set(),
    );
    expect(byCategory).toHaveLength(1);
    expect(byCategory[0].key).toBe('BatteryTemp_temp');
  });
});