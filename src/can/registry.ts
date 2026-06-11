import type {MessageDefinition} from '../types/can';
import type {CustomMessageDef} from './types';
import {
  CORE_SIGNAL_KEYS,
  CORE_SIGNAL_LABELS,
  makeSignalKey,
} from './types';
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
import {MSG_DIS_TORQUE, MSG_FRONT_TORQUE, MSG_REAR_TORQUE} from './messages/torque';
import {buildCustomSignalIndex} from './signalIndex';
import {VEHICLE_PROBE_IDS} from './vehicleProfile';

/**
 * Central registry for all CAN message decoders.
 * To add a new message: create src/can/messages/<name>.ts and append here.
 *
 * Core signal bit layouts are derived from the community DBC maintained at
 * https://github.com/joshwardell/model3dbc (MIT). See ATTRIBUTION.md.
 *
 * Map keyed by CAN ID for O(1) lookup in the decoder hot path and
 * architectural consistency with the dynamic message registry.
 */
export const CAN_MESSAGE_REGISTRY = new Map<number, MessageDefinition>([
  [MSG_SPEED.id, MSG_SPEED],
  [MSG_SOC.id, MSG_SOC],
  [MSG_REAR_TORQUE.id, MSG_REAR_TORQUE],
  [MSG_DIS_TORQUE.id, MSG_DIS_TORQUE],
  [MSG_FRONT_TORQUE.id, MSG_FRONT_TORQUE],
  [MSG_REAR_POWER.id, MSG_REAR_POWER],
  [MSG_FRONT_POWER.id, MSG_FRONT_POWER],
  [MSG_POWER_LIMITS.id, MSG_POWER_LIMITS],
  [MSG_TOTAL_ENERGY.id, MSG_TOTAL_ENERGY],
  [MSG_TEMPS.id, MSG_TEMPS],
  [MSG_DRIVE_STATE.id, MSG_DRIVE_STATE],
  [MSG_ODOMETER.id, MSG_ODOMETER],
  [MSG_BATTERY.id, MSG_BATTERY],
  [MSG_RANGE.id, MSG_RANGE],
]);

const dynamicRegistry = new Map<number, CustomMessageDef>();

let cachedSignalOptions: SignalOption[] | null = null;
let cachedSignalOptionsByKey: Map<string, SignalOption> | null = null;

export const CAN_SUBSCRIBE_IDS: number[] = Array.from(
  CAN_MESSAGE_REGISTRY.keys(),
);

function invalidateSignalOptionsCache(): void {
  cachedSignalOptions = null;
  cachedSignalOptionsByKey = null;
}

function rebuildSignalOptionsCache(): void {
  const coreOptions: SignalOption[] = CORE_SIGNAL_KEYS.map(key => ({
    key,
    label: CORE_SIGNAL_LABELS[key],
    source: 'core' as const,
  }));

  const customOptions: SignalOption[] = [];
  for (const message of getAllCustomMessages()) {
    for (const signal of message.signals) {
      const key = makeSignalKey(message.name, signal.name);
      customOptions.push({
        key,
        label: `${message.name} · ${signal.name}`,
        unit: signal.unit,
        source: 'custom',
        messageName: message.name,
        category: message.category,
      });
    }
  }

  const all = [...coreOptions, ...customOptions];
  cachedSignalOptions = all;
  cachedSignalOptionsByKey = new Map(all.map(option => [option.key, option]));
}

export function getMessageById(id: number): MessageDefinition | undefined {
  return CAN_MESSAGE_REGISTRY.get(id);
}

export function getCoreMessageIds(): number[] {
  return Array.from(CAN_MESSAGE_REGISTRY.keys());
}

export function addDynamicMessages(defs: CustomMessageDef[]): void {
  for (const def of defs) {
    if (CAN_MESSAGE_REGISTRY.has(def.id)) {
      throw new Error(
        `Duplicate message ID 0x${def.id.toString(16).toUpperCase()} already exists in core registry`,
      );
    }
    if (dynamicRegistry.has(def.id)) {
      throw new Error(
        `Duplicate message ID 0x${def.id.toString(16).toUpperCase()} already exists in dynamic registry`,
      );
    }
  }

  for (const def of defs) {
    dynamicRegistry.set(def.id, def);
  }
  invalidateSignalOptionsCache();
}

export function removeDynamicMessage(id: number): void {
  dynamicRegistry.delete(id);
  invalidateSignalOptionsCache();
}

export function clearDynamicMessages(): void {
  dynamicRegistry.clear();
  invalidateSignalOptionsCache();
}

export function setDynamicMessageEnabled(id: number, enabled: boolean): void {
  const existing = dynamicRegistry.get(id);
  if (existing) {
    dynamicRegistry.set(id, {...existing, enabled});
    invalidateSignalOptionsCache();
  }
}

export function getDynamicMessageById(
  id: number,
): CustomMessageDef | undefined {
  return dynamicRegistry.get(id);
}

export function getEnabledDynamicMessageById(
  id: number,
): CustomMessageDef | undefined {
  const definition = dynamicRegistry.get(id);
  return definition?.enabled ? definition : undefined;
}

export function getAllCustomMessages(): CustomMessageDef[] {
  return Array.from(dynamicRegistry.values());
}

export function getEnabledCustomMessages(): CustomMessageDef[] {
  return getAllCustomMessages().filter(message => message.enabled);
}

export function getAllSubscribeIds(): number[] {
  const customIds = getEnabledCustomMessages().map(message => message.id);
  return [...new Set([...CAN_SUBSCRIBE_IDS, ...VEHICLE_PROBE_IDS, ...customIds])];
}

export function getCustomSignalKeys(): string[] {
  return buildCustomSignalIndex(getAllCustomMessages()).keys;
}

export function getAllAvailableSignalKeys(): string[] {
  return [...CORE_SIGNAL_KEYS, ...getCustomSignalKeys()];
}

export interface SignalOption {
  key: string;
  label: string;
  unit?: string;
  source: 'core' | 'custom';
  messageName?: string;
  category?: string;
}

export function getAllAvailableSignalOptions(): SignalOption[] {
  if (!cachedSignalOptions) {
    rebuildSignalOptionsCache();
  }
  return cachedSignalOptions!;
}

export function getSignalOptionByKey(key: string): SignalOption | undefined {
  if (!cachedSignalOptionsByKey) {
    rebuildSignalOptionsCache();
  }
  return cachedSignalOptionsByKey!.get(key);
}

export function replaceDynamicMessages(defs: CustomMessageDef[]): void {
  clearDynamicMessages();
  addDynamicMessages(defs);
}