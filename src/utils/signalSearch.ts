import type {SignalOption} from '../can/registry';

export type SignalSourceFilter = 'all' | 'custom' | 'core';
export type SignalAddedFilter = 'all' | 'added' | 'not-added';

export function filterSignalOptions(
  options: SignalOption[],
  query: string,
  sourceFilter: SignalSourceFilter,
  addedFilter: SignalAddedFilter,
  monitoredKeys: ReadonlySet<string>,
): SignalOption[] {
  const normalized = query.trim().toLowerCase();

  return options.filter(option => {
    if (sourceFilter !== 'all' && option.source !== sourceFilter) {
      return false;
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