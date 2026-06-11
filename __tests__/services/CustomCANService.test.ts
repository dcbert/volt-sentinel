import type {CustomCANFile} from '../../src/can/types';
import {customCANService} from '../../src/services/CustomCANService';
import {useSettingsStore} from '../../src/store/useSettingsStore';
import {clearDynamicMessages} from '../../src/can/registry';

const sampleFile: CustomCANFile = {
  version: '1.0',
  messages: [
    {
      id: 0x901,
      name: 'CellVoltages',
      dlc: 8,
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
      ],
    },
  ],
};

describe('CustomCANService', () => {
  beforeEach(() => {
    clearDynamicMessages();
    useSettingsStore.setState({
      customCANMessages: [],
      customCANVersion: 1,
    });
  });

  it('validateAndMerge preserves enabled state for replaced messages', () => {
    const existing = [
      {
        id: 0x901,
        name: 'OldName',
        dlc: 8,
        enabled: false,
        source: 'custom' as const,
        signals: [
          {
            name: 'OldSignal',
            startBit: 0,
            bitLength: 8,
            isSigned: false,
          },
        ],
      },
    ];

    const result = customCANService.validateAndMerge(sampleFile, existing);
    expect(result.merged).toHaveLength(1);
    expect(result.merged[0].enabled).toBe(false);
    expect(result.merged[0].name).toBe('CellVoltages');
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('auto-enables newly imported messages by default', async () => {
    const result = await customCANService.importFromJSON(sampleFile);
    expect(result.newMessageCount).toBe(1);
    expect(useSettingsStore.getState().customCANMessages[0].enabled).toBe(true);
  });

  it('silently skips core ID collisions on import', async () => {
    const result = await customCANService.importFromJSON({
      version: '1.0',
      messages: [{...sampleFile.messages[0], id: 0x257}],
    });
    expect(result.newMessageCount).toBe(0);
    expect(useSettingsStore.getState().customCANMessages).toHaveLength(0);
  });
});