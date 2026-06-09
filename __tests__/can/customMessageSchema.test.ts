import {parseCustomCANFile, normalizeId} from '../../src/can/validation/customMessageSchema';

describe('customMessageSchema', () => {
  const validFile = {
    version: '1.0',
    app: 'VoltSentinel',
    messages: [
      {
        id: 0x999,
        name: 'TestMessage',
        dlc: 8,
        category: 'Battery',
        signals: [
          {
            name: 'cellVoltage',
            startBit: 0,
            bitLength: 16,
            isSigned: false,
            byteOrder: 'intel',
            scale: 0.01,
            offset: 0,
            unit: 'V',
          },
        ],
      },
    ],
  };

  it('parses a valid minimal file', () => {
    const parsed = parseCustomCANFile(validFile);
    expect(parsed.version).toBe('1.0');
    expect(parsed.messages[0].id).toBe(0x999);
    expect(parsed.messages[0].signals[0].name).toBe('cellVoltage');
  });

  it('normalizes hex string IDs', () => {
    expect(normalizeId('0x257')).toBe(0x257);
    expect(normalizeId(599)).toBe(599);
  });

  it('rejects duplicate signal names inside a message', () => {
    expect(() =>
      parseCustomCANFile({
        ...validFile,
        messages: [
          {
            ...validFile.messages[0],
            signals: [
              validFile.messages[0].signals[0],
              {...validFile.messages[0].signals[0]},
            ],
          },
        ],
      }),
    ).toThrow(/Duplicate signal name/);
  });

  it('rejects ID collision with core registry', () => {
    expect(() =>
      parseCustomCANFile({
        ...validFile,
        messages: [{...validFile.messages[0], id: 0x257}],
      }),
    ).toThrow(/already exists in core registry/);
  });

  it('rejects invalid byteOrder', () => {
    expect(() =>
      parseCustomCANFile({
        ...validFile,
        messages: [
          {
            ...validFile.messages[0],
            signals: [
              {
                ...validFile.messages[0].signals[0],
                byteOrder: 'invalid',
              },
            ],
          },
        ],
      }),
    ).toThrow();
  });

  it('rejects bit ranges beyond 64 bits', () => {
    expect(() =>
      parseCustomCANFile({
        ...validFile,
        messages: [
          {
            ...validFile.messages[0],
            signals: [
              {
                ...validFile.messages[0].signals[0],
                startBit: 60,
                bitLength: 8,
              },
            ],
          },
        ],
      }),
    ).toThrow(/exceeds DLC 8/);
  });

  it('accepts valueTable and omits it when not needed', () => {
    const withTable = parseCustomCANFile({
      ...validFile,
      messages: [
        {
          ...validFile.messages[0],
          signals: [
            {
              ...validFile.messages[0].signals[0],
              valueTable: {'1': 'On', '0': 'Off'},
            },
          ],
        },
      ],
    });
    expect(withTable.messages[0].signals[0].valueTable).toEqual({
      1: 'On',
      0: 'Off',
    });

    const withoutTable = parseCustomCANFile(validFile);
    expect(withoutTable.messages[0].signals[0].valueTable).toBeUndefined();
  });

  it('formats validation errors clearly', () => {
    try {
      parseCustomCANFile({version: '1.0', messages: []});
      fail('expected throw');
    } catch (error) {
      expect((error as Error).message).toMatch(/Invalid custom CAN file/);
    }
  });
});