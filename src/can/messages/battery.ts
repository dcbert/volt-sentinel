import type { MessageDefinition } from '../../types/can';

export const MSG_BATTERY: MessageDefinition = {
  id: 0x132,
  name: 'BatteryVoltageCurrent',
  signals: [
    {
      name: 'batteryVoltage',
      startBit: 0,
      length: 16,
      type: 'unsigned',
      scale: 0.01,
    },
    {
      name: 'batteryCurrent',
      startBit: 16,
      length: 15,
      type: 'signed',
      scale: -0.01,
    },
  ],
  apply: values => ({
    batteryVoltage: values.batteryVoltage,
    batteryCurrent: values.batteryCurrent,
  }),
};

export const MSG_RANGE: MessageDefinition = {
  id: 0x33a,
  name: 'Range',
  signals: [
    {
      name: 'estimatedRangeMi',
      startBit: 0,
      length: 10,
      type: 'unsigned',
    },
  ],
  apply: values => ({
    estimatedRangeMi: values.estimatedRangeMi,
    estimatedRangeKm: values.estimatedRangeMi * 1.60934,
  }),
};