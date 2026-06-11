import type { MessageDefinition } from '../../types/can';

export const MSG_SOC: MessageDefinition = {
  id: 0x292,
  name: 'StateOfCharge',
  signals: [
    {name: 'socMin', startBit: 0, length: 10, type: 'unsigned', scale: 0.1},
    {name: 'socUi', startBit: 10, length: 10, type: 'unsigned', scale: 0.1},
    {name: 'socMax', startBit: 20, length: 10, type: 'unsigned', scale: 0.1},
    {name: 'socAvg', startBit: 30, length: 10, type: 'unsigned', scale: 0.1},
  ],
  apply: values => ({
    socUi: values.socUi,
    socMin: values.socMin,
    socMax: values.socMax,
    socAvg: values.socAvg,
  }),
};