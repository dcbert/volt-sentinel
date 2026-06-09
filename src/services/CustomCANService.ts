import type {CustomCANFile, CustomMessageDef} from '../can/types';
import {
  fileToCustomMessageDefs,
  parseCustomCANFile,
} from '../can/validation/customMessageSchema';
import {
  addDynamicMessages,
  getAllCustomMessages,
  replaceDynamicMessages,
  removeDynamicMessage,
  setDynamicMessageEnabled,
  clearDynamicMessages,
} from '../can/registry';
import {canDecoder} from '../can/decoder';
import {useSettingsStore} from '../store/useSettingsStore';

export interface MergeResult {
  merged: CustomMessageDef[];
  warnings: string[];
  newMessageCount: number;
  newSignalCount: number;
}

class CustomCANService {
  bootstrapFromSettings() {
    const messages = useSettingsStore.getState().customCANMessages;
    this.registerMessages(messages);
  }

  registerMessages(messages: CustomMessageDef[]) {
    replaceDynamicMessages(messages);
    canDecoder.setCustomMessageDefs(getAllCustomMessages());
  }

  validateAndMerge(
    file: CustomCANFile,
    existing: CustomMessageDef[],
  ): MergeResult {
    const warnings: string[] = [];
    const incoming = fileToCustomMessageDefs(file);
    const existingById = new Map(existing.map(message => [message.id, message]));
    const merged = [...existing];
    let newMessageCount = 0;
    let newSignalCount = 0;

    for (const message of incoming) {
      const prior = existingById.get(message.id);
      if (prior) {
        warnings.push(
          `Message 0x${message.id.toString(16).toUpperCase()} (${message.name}) replaced existing definition`,
        );
        const index = merged.findIndex(item => item.id === message.id);
        merged[index] = {
          ...message,
          enabled: prior.enabled,
          importedAt: message.importedAt,
        };
        newSignalCount += message.signals.length;
        continue;
      }

      merged.push(message);
      newMessageCount += 1;
      newSignalCount += message.signals.length;
    }

    return {merged, warnings, newMessageCount, newSignalCount};
  }

  async importFromJSON(json: unknown): Promise<MergeResult> {
    const file = parseCustomCANFile(json);
    const existing = useSettingsStore.getState().customCANMessages;
    const result = this.validateAndMerge(file, existing);

    useSettingsStore.getState().setCustomCANMessages(result.merged);
    this.registerMessages(result.merged);

    return result;
  }

  toggleMessageEnabled(id: number, enabled: boolean) {
    useSettingsStore.getState().toggleCustomMessageEnabled(id, enabled);
    setDynamicMessageEnabled(id, enabled);
    canDecoder.refreshCustomDefs();
  }

  removeMessage(id: number) {
    useSettingsStore.getState().removeCustomMessage(id);
    removeDynamicMessage(id);
    canDecoder.refreshCustomDefs();
  }

  resetAll() {
    useSettingsStore.getState().resetCustomCAN();
    clearDynamicMessages();
    canDecoder.setCustomMessageDefs([]);
  }

  getPersistedMessages(): CustomMessageDef[] {
    return useSettingsStore.getState().customCANMessages;
  }

  countSignals(messages: CustomMessageDef[]): number {
    return messages.reduce((total, message) => total + message.signals.length, 0);
  }
}

export const customCANService = new CustomCANService();