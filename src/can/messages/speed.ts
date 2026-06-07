import type { MessageDefinition } from '../../types/can';

export const MSG_SPEED: MessageDefinition = {
  id: 0x257,
  name: 'VehicleSpeed',
  signals: [
    {
      name: 'speedRaw',
      startBit: 12,
      length: 12,
      type: 'unsigned',
      scale: 0.08,
      offset: -40,
    },
    {name: 'uiSpeed', startBit: 24, length: 8, type: 'unsigned'},
    {name: 'mphFlag', startBit: 32, length: 1, type: 'unsigned'},
  ],
  apply: values => {
    const kph = values.speedRaw;
    return {
      speedKph: kph,
      speedMph: kph * 0.621371,
      uiSpeed: values.uiSpeed,
    };
  },
};