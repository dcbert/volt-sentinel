import type {CustomMessageDef, SignalDef} from './types';
import {makeSignalKey} from './types';

export interface CustomSignalMatch {
  message: CustomMessageDef;
  signal: SignalDef;
}

export interface CustomSignalIndex {
  keys: string[];
  byKey: Map<string, CustomSignalMatch>;
}

/** Build a signal-key index from custom message definitions for O(1) lookups. */
export function buildCustomSignalIndex(
  messages: CustomMessageDef[],
): CustomSignalIndex {
  const keys: string[] = [];
  const byKey = new Map<string, CustomSignalMatch>();

  for (const message of messages) {
    for (const signal of message.signals) {
      const key = makeSignalKey(message.name, signal.name);
      keys.push(key);
      byKey.set(key, {message, signal});
    }
  }

  return {keys, byKey};
}