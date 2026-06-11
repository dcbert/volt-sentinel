import {pruneMonitoredSignalKeys} from '../../src/store/useSettingsStore';
import type {CustomMessageDef} from '../../src/can/types';

const messages: CustomMessageDef[] = [
  {
    id: 0x123,
    name: 'BatteryTemp',
    dlc: 8,
    signals: [
      {
        name: 'temp',
        startBit: 0,
        bitLength: 16,
        isSigned: false,
      },
      {
        name: 'fan',
        startBit: 16,
        bitLength: 8,
        isSigned: false,
      },
    ],
    enabled: true,
    source: 'custom',
  },
];

describe('pruneMonitoredSignalKeys', () => {
  it('keeps only keys that still exist in custom messages', () => {
    const pruned = pruneMonitoredSignalKeys(
      ['BatteryTemp_temp', 'BatteryTemp_fan', 'Missing_signal'],
      messages,
    );

    expect(pruned).toEqual(['BatteryTemp_temp', 'BatteryTemp_fan']);
  });

  it('returns empty array when no keys match', () => {
    expect(pruneMonitoredSignalKeys(['gone'], messages)).toEqual([]);
  });
});