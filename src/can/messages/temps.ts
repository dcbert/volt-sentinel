import type { MessageDefinition } from '../../types/can';

export const MSG_TEMPS: MessageDefinition = {
  id: 0x321,
  name: 'CoolantAmbientTemps',
  signals: [
    {
      name: 'batteryTempC',
      startBit: 0,
      length: 10,
      type: 'unsigned',
      scale: 0.125,
      offset: -40,
    },
    {
      name: 'coolantTempPowertrainC',
      startBit: 10,
      length: 11,
      type: 'unsigned',
      scale: 0.125,
      offset: -40,
    },
    {
      name: 'ambientTempC',
      startBit: 24,
      length: 8,
      type: 'unsigned',
      scale: 0.5,
      offset: -40,
    },
  ],
  apply: values => ({
    batteryTempC: values.batteryTempC,
    coolantTempPowertrainC: values.coolantTempPowertrainC,
    ambientTempC: values.ambientTempC,
  }),
};