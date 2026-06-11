import type {SignalOption} from '../can/registry';
import type {CustomSignalValue} from '../can/types';

export type SignalSourceFilter = 'all' | 'custom' | 'core';
export type SignalAddedFilter = 'all' | 'added' | 'not-added';
export type SignalActivityFilter = 'all' | 'active' | 'inactive';

/** Custom signal keys the decoder has received at least once this session. */
export function getActiveCustomSignalKeys(
  customSignals: Readonly<Record<string, CustomSignalValue>>,
): Set<string> {
  const keys = new Set<string>();
  for (const [key, value] of Object.entries(customSignals)) {
    if (value.lastUpdate != null) {
      keys.add(key);
    }
  }
  return keys;
}

export function filterSignalOptions(
  options: SignalOption[],
  query: string,
  sourceFilter: SignalSourceFilter,
  addedFilter: SignalAddedFilter,
  monitoredKeys: ReadonlySet<string>,
  activityFilter: SignalActivityFilter = 'all',
  activeCustomKeys: ReadonlySet<string> = new Set(),
): SignalOption[] {
  const normalized = query.trim().toLowerCase();

  return options.filter(option => {
    if (sourceFilter !== 'all' && option.source !== sourceFilter) {
      return false;
    }

    if (option.source === 'custom' && activityFilter !== 'all') {
      const isActive = activeCustomKeys.has(option.key);
      if (activityFilter === 'active' && !isActive) {
        return false;
      }
      if (activityFilter === 'inactive' && isActive) {
        return false;
      }
    }

    const isAdded = monitoredKeys.has(option.key);
    if (addedFilter === 'added' && !isAdded) {
      return false;
    }
    if (addedFilter === 'not-added' && isAdded) {
      return false;
    }

    if (normalized) {
      const haystack =
        `${option.key} ${option.label} ${option.messageName ?? ''} ${option.category ?? ''}`.toLowerCase();
      if (!haystack.includes(normalized)) {
        return false;
      }
    }

    return true;
  });
}