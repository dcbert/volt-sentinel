import type { MessageDefinition } from '../../types/can';

export const MSG_REAR_POWER: MessageDefinition = {
  id: 0x266,
  name: 'RearPower',
  signals: [
    {
      name: 'rearPowerKw',
      startBit: 0,
      length: 11,
      type: 'signed',
      scale: 0.5,
    },
  ],
  apply: values => ({rearPowerKw: values.rearPowerKw}),
};

export const MSG_FRONT_POWER: MessageDefinition = {
  id: 0x2e5,
  name: 'FrontPower',
  signals: [
    {
      name: 'frontPowerKw',
      startBit: 0,
      length: 11,
      type: 'signed',
      scale: 0.5,
    },
  ],
  apply: values => ({frontPowerKw: values.frontPowerKw}),
};

export const MSG_POWER_LIMITS: MessageDefinition = {
  id: 0x252,
  name: 'PowerLimits',
  signals: [
    {
      name: 'regenPowerLimitKw',
      startBit: 0,
      length: 16,
      type: 'unsigned',
      scale: 0.01,
    },
    {
      name: 'dischargePowerLimitKw',
      startBit: 16,
      length: 16,
      type: 'unsigned',
      scale: 0.01,
    },
  ],
  apply: values => ({
    regenPowerLimitKw: values.regenPowerLimitKw,
    dischargePowerLimitKw: values.dischargePowerLimitKw,
  }),
};

export const MSG_TOTAL_ENERGY: MessageDefinition = {
  id: 0x3d2,
  name: 'TotalEnergy',
  signals: [
    {
      name: 'totalDischargeKwh',
      startBit: 0,
      length: 32,
      type: 'unsigned',
      scale: 0.001,
    },
    {
      name: 'totalChargeKwh',
      startBit: 32,
      length: 32,
      type: 'unsigned',
      scale: 0.001,
    },
  ],
  apply: values => ({
    totalDischargeKwh: values.totalDischargeKwh,
    totalChargeKwh: values.totalChargeKwh,
  }),
};