import type {SignalOption} from '../../src/can/registry';
import {filterSignalOptions} from '../../src/utils/signalSearch';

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