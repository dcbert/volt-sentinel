import type { MessageDefinition } from '../../types/can';

export const MSG_ODOMETER: MessageDefinition = {
  id: 0x3b6,
  name: 'Odometer',
  signals: [
    {
      name: 'odometerMeters',
      startBit: 0,
      length: 32,
      type: 'unsigned',
    },
  ],
  apply: values => ({
    odometerKm: values.odometerMeters * 0.001,
  }),
};