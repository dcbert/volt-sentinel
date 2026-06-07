import type { MessageDefinition } from '../types/can';
import {MSG_BATTERY, MSG_RANGE} from './messages/battery';
import {MSG_DRIVE_STATE} from './messages/drive';
import {MSG_ODOMETER} from './messages/odometer';
import {
  MSG_FRONT_POWER,
  MSG_POWER_LIMITS,
  MSG_REAR_POWER,
  MSG_TOTAL_ENERGY,
} from './messages/power';
import {MSG_SOC} from './messages/soc';
import {MSG_SPEED} from './messages/speed';
import {MSG_TEMPS} from './messages/temps';
import {MSG_FRONT_TORQUE, MSG_REAR_TORQUE} from './messages/torque';

/**
 * Central registry for all CAN message decoders.
 * To add a new message: create src/can/messages/<name>.ts and append here.
 */
export const CAN_MESSAGE_REGISTRY: MessageDefinition[] = [
  MSG_SPEED,
  MSG_SOC,
  MSG_REAR_TORQUE,
  MSG_FRONT_TORQUE,
  MSG_REAR_POWER,
  MSG_FRONT_POWER,
  MSG_POWER_LIMITS,
  MSG_TOTAL_ENERGY,
  MSG_TEMPS,
  MSG_DRIVE_STATE,
  MSG_ODOMETER,
  MSG_BATTERY,
  MSG_RANGE,
];

export const CAN_SUBSCRIBE_IDS: number[] = CAN_MESSAGE_REGISTRY.map(
  message => message.id,
);

export function getMessageById(id: number): MessageDefinition | undefined {
  return CAN_MESSAGE_REGISTRY.find(message => message.id === id);
}