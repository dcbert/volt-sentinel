import type {MessageDefinition, SignalDefinition} from '../types/can';
import type {CustomCANFile, SignalDef} from './types';
import {CAN_MESSAGE_REGISTRY} from './registry';

function coreSignalToSignalDef(signal: SignalDefinition): SignalDef {
  return {
    name: signal.name,
    startBit: signal.startBit,
    bitLength: signal.length,
    isSigned: signal.type === 'signed',
    byteOrder: signal.isLittleEndian === false ? 'motorola' : 'intel',
    scale: signal.scale ?? 1,
    offset: signal.offset ?? 0,
    unit: '',
  };
}

export function exportMessageAsCustomJSON(
  definition: MessageDefinition,
): CustomCANFile {
  return {
    version: '1.0',
    app: 'VoltSentinel',
    exportedAt: new Date().toISOString(),
    description: `Exported core message ${definition.name}`,
    messages: [
      {
        id: definition.id,
        name: definition.name,
        dlc: 8,
        category: 'Core',
        signals: definition.signals.map(coreSignalToSignalDef),
      },
    ],
  };
}

export function exportFullRegistryAsCustomJSON(): CustomCANFile {
  return {
    version: '1.0',
    app: 'VoltSentinel',
    exportedAt: new Date().toISOString(),
    description: 'Full VoltSentinel core registry export',
    messages: Array.from(CAN_MESSAGE_REGISTRY.values()).map(definition => ({
      id: definition.id,
      name: definition.name,
      dlc: 8,
      category: 'Core',
      signals: definition.signals.map(coreSignalToSignalDef),
    })),
  };
}

export function exportCustomMessagesAsJSON(
  messages: Array<{
    id: number;
    name: string;
    dlc: number;
    category?: string;
    signals: SignalDef[];
  }>,
  description?: string,
): CustomCANFile {
  return {
    version: '1.0',
    app: 'VoltSentinel',
    exportedAt: new Date().toISOString(),
    description: description ?? 'VoltSentinel custom CAN messages',
    messages: messages.map(message => ({
      id: message.id,
      name: message.name,
      dlc: message.dlc,
      category: message.category,
      signals: message.signals,
    })),
  };
}