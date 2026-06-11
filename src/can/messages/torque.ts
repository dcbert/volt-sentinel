import type { MessageDefinition } from '../../types/can';

export const MSG_REAR_TORQUE: MessageDefinition = {
  id: 0x108,
  name: 'RearMotor',
  signals: [
    {
      name: 'rearTorqueRequest',
      startBit: 12,
      length: 13,
      type: 'signed',
      scale: 2,
    },
    {
      name: 'rearTorqueActual',
      startBit: 27,
      length: 13,
      type: 'signed',
      scale: 2,
    },
  ],
  apply: values => ({
    rearTorqueRequest: values.rearTorqueRequest,
    rearTorqueActual: values.rearTorqueActual,
  }),
};

/** Highland / unified drivetrain bus (DIS_torque @ 0x1D8). */
export const MSG_DIS_TORQUE: MessageDefinition = {
  id: 0x1d8,
  name: 'DisTorque',
  signals: [
    {
      name: 'rearTorqueRequest',
      startBit: 8,
      length: 15,
      type: 'signed',
      scale: 0.1,
    },
    {
      name: 'rearTorqueActual',
      startBit: 24,
      length: 13,
      type: 'signed',
      scale: 2,
    },
  ],
  apply: values => ({
    rearTorqueRequest: values.rearTorqueRequest,
    rearTorqueActual: values.rearTorqueActual,
  }),
};

export const MSG_FRONT_TORQUE: MessageDefinition = {
  id: 0x186,
  name: 'FrontMotor',
  signals: [
    {
      name: 'frontTorqueRequest',
      startBit: 12,
      length: 13,
      type: 'signed',
      scale: 2,
    },
    {
      name: 'frontTorqueActual',
      startBit: 27,
      length: 13,
      type: 'signed',
      scale: 2,
    },
  ],
  apply: values => ({
    frontTorqueRequest: values.frontTorqueRequest,
    frontTorqueActual: values.frontTorqueActual,
  }),
};