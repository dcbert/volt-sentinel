import type { MessageDefinition } from '../../types/can';
import {parseDriveState, parseGear} from '../bitExtractor';

export const MSG_DRIVE_STATE: MessageDefinition = {
  id: 0x118,
  name: 'DriveState',
  signals: [
    {name: 'driveState', startBit: 16, length: 3, type: 'unsigned'},
    {name: 'brakePedal', startBit: 19, length: 2, type: 'unsigned'},
    {name: 'gear', startBit: 21, length: 3, type: 'unsigned'},
    {
      name: 'pedalPosition',
      startBit: 32,
      length: 8,
      type: 'unsigned',
      scale: 0.4,
    },
  ],
  apply: values => ({
    driveState: parseDriveState(values.driveState),
    brakePedal: values.brakePedal,
    gear: parseGear(values.gear),
    pedalPosition: values.pedalPosition,
  }),
};