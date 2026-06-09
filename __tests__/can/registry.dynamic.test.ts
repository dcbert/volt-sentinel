import {
  addDynamicMessages,
  clearDynamicMessages,
  getAllAvailableSignalKeys,
  getEnabledCustomMessages,
  getAllCustomMessages,
} from '../../src/can/registry';
import type {CustomMessageDef} from '../../src/can/types';

const sampleMessage: CustomMessageDef = {
  id: 0x901,
  name: 'CellVoltages',
  dlc: 8,
  category: 'Battery',
  enabled: true,
  source: 'custom',
  signals: [
    {
      name: 'Cell1_V',
      startBit: 0,
      bitLength: 16,
      isSigned: false,
      byteOrder: 'intel',
      scale: 0.001,
      unit: 'V',
    },
    {
      name: 'Cell2_V',
      startBit: 16,
      bitLength: 16,
      isSigned: false,
      byteOrder: 'intel',
      scale: 0.001,
      unit: 'V',
    },
  ],
};

describe('registry dynamic messages', () => {
  afterEach(() => {
    clearDynamicMessages();
  });

  it('rejects IDs already in core registry', () => {
    expect(() =>
      addDynamicMessages([
        {
          ...sampleMessage,
          id: 0x257,
        },
      ]),
    ).toThrow(/core registry/);
  });

  it('returns only enabled messages from getEnabledCustomMessages', () => {
    addDynamicMessages([
      sampleMessage,
      {...sampleMessage, id: 0x902, name: 'DisabledMsg', enabled: false},
    ]);

    const enabled = getEnabledCustomMessages();
    expect(enabled).toHaveLength(1);
    expect(enabled[0].name).toBe('CellVoltages');
  });

  it('returns core and custom keys from getAllAvailableSignalKeys', () => {
    addDynamicMessages([sampleMessage]);
    const keys = getAllAvailableSignalKeys();

    expect(keys).toContain('speedKph');
    expect(keys).toContain('CellVoltages_Cell1_V');
    expect(keys).toContain('CellVoltages_Cell2_V');
  });

  it('accumulates multiple imports without replacing unrelated messages', () => {
    addDynamicMessages([sampleMessage]);
    addDynamicMessages([
      {
        ...sampleMessage,
        id: 0x903,
        name: 'ThermalExtended',
        signals: [
          {
            name: 'InletTemp',
            startBit: 0,
            bitLength: 10,
            isSigned: false,
            byteOrder: 'intel',
          },
        ],
      },
    ]);

    expect(getAllCustomMessages()).toHaveLength(2);
  });
});