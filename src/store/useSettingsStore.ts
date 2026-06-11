import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {CustomMessageDef, DashboardCardConfig} from '../can/types';
import {getSignalOptionByKey} from '../can/registry';
import {buildCustomSignalIndex} from '../can/signalIndex';
import {
  CHART_PALETTE,
  DEFAULT_CHART_SLOTS,
  DEFAULT_CHART_TIME_WINDOW,
  migrateChartSlots,
} from '../config/charts';
import {
  DEFAULT_DASHBOARD_CARDS,
  migrateDashboardCards,
} from '../config/dashboardLayout';
import type {ChartSlotConfig, ChartTimeWindowSec} from '../types/charts';
import type {
  AppSettings,
  MockDataMode,
  MockScenario,
} from '../types/settings';

const SETTINGS_KEY = 'voltsentinel-settings-v2';

export function getMockServerHost(): string {
  return Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
}

const defaultSettings: AppSettings = {
  units: 'metric',
  accent: 'cyan',
  connection: {
    host: '192.168.4.1',
    port: 1338,
  },
  loggingEnabled: false,
  useMockData: false,
  mockDataMode: __DEV__ ? 'server' : 'off',
  mockScenario: 'driving',
  dashboardCards: DEFAULT_DASHBOARD_CARDS,
  customCANMessages: [],
  customCANVersion: 1,
  monitoredSignalKeys: [],
  chartTimeWindowSec: DEFAULT_CHART_TIME_WINDOW,
  chartSlots: DEFAULT_CHART_SLOTS,
};

interface SettingsState extends AppSettings {
  hydrated: boolean;
  setUnits: (units: AppSettings['units']) => void;
  setAccent: (accent: AppSettings['accent']) => void;
  setConnection: (host: string, port: number) => void;
  setLoggingEnabled: (enabled: boolean) => void;
  setMockDataMode: (mode: MockDataMode) => void;
  setMockScenario: (scenario: MockScenario) => void;
  applyMockServerConnection: () => void;
  applyLiveAdapterConnection: () => void;
  toggleCardVisibility: (cardId: string) => void;
  moveCard: (cardId: string, direction: 'up' | 'down') => void;
  resetDashboardLayout: () => void;
  setCustomCANMessages: (messages: CustomMessageDef[]) => void;
  importCustomCANMessages: (messages: CustomMessageDef[]) => void;
  toggleCustomMessageEnabled: (id: number, enabled?: boolean) => void;
  removeCustomMessage: (id: number) => void;
  resetCustomCAN: () => void;
  addOrUpdateDashboardCustomCard: (config: DashboardCardConfig) => void;
  removeDashboardCard: (cardId: string) => void;
  updateDashboardCard: (
    cardId: string,
    patch: Partial<DashboardCardConfig>,
  ) => void;
  addMonitoredSignal: (key: string) => void;
  removeMonitoredSignal: (key: string) => void;
  toggleMonitoredSignal: (key: string) => void;
  clearMonitoredSignals: () => void;
  setChartTimeWindow: (windowSec: ChartTimeWindowSec) => void;
  setChartSlots: (slots: ChartSlotConfig[]) => void;
  addChartSlot: (signalKey: string) => void;
  removeChartSlot: (slotId: string) => void;
  updateChartSlot: (slotId: string, patch: Partial<ChartSlotConfig>) => void;
  resetChartLayout: () => void;
}

function sortCards(cards: DashboardCardConfig[]): DashboardCardConfig[] {
  return [...cards].sort((a, b) => a.order - b.order);
}

function nextCardOrder(cards: DashboardCardConfig[]): number {
  if (cards.length === 0) {
    return 0;
  }
  return Math.max(...cards.map(card => card.order)) + 1;
}

function sortChartSlots(slots: ChartSlotConfig[]): ChartSlotConfig[] {
  return [...slots].sort((a, b) => a.order - b.order);
}

function nextChartOrder(slots: ChartSlotConfig[]): number {
  if (slots.length === 0) {
    return 0;
  }
  return Math.max(...slots.map(slot => slot.order)) + 1;
}

export function pruneMonitoredSignalKeys(
  keys: string[],
  messages: CustomMessageDef[],
): string[] {
  const valid = new Set(buildCustomSignalIndex(messages).keys);
  return keys.filter(key => valid.has(key));
}

function getCustomSignalKeysFromMessages(
  messages: CustomMessageDef[],
): string[] {
  return buildCustomSignalIndex(messages).keys;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...defaultSettings,
      hydrated: false,
      setUnits: units => set({units}),
      setAccent: accent => set({accent}),
      setConnection: (host, port) =>
        set({connection: {host, port}}),
      setLoggingEnabled: loggingEnabled => set({loggingEnabled}),
      setMockDataMode: mockDataMode =>
        set({
          mockDataMode,
          useMockData: mockDataMode === 'inline',
        }),
      setMockScenario: mockScenario => set({mockScenario}),
      applyMockServerConnection: () =>
        set({
          connection: {host: getMockServerHost(), port: 1338},
          mockDataMode: 'server',
          useMockData: false,
        }),
      applyLiveAdapterConnection: () =>
        set({
          connection: {host: '192.168.4.1', port: 1338},
          mockDataMode: 'off',
          useMockData: false,
        }),
      toggleCardVisibility: cardId =>
        set({
          dashboardCards: get().dashboardCards.map(card =>
            card.id === cardId ? {...card, visible: !card.visible} : card,
          ),
        }),
      moveCard: (cardId, direction) => {
        const cards = sortCards(get().dashboardCards);
        const index = cards.findIndex(card => card.id === cardId);
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (index < 0 || swapIndex < 0 || swapIndex >= cards.length) {
          return;
        }
        const next = [...cards];
        const currentOrder = next[index].order;
        next[index] = {...next[index], order: next[swapIndex].order};
        next[swapIndex] = {...next[swapIndex], order: currentOrder};
        set({dashboardCards: next});
      },
      resetDashboardLayout: () =>
        set({dashboardCards: DEFAULT_DASHBOARD_CARDS}),
      setCustomCANMessages: customCANMessages =>
        set({
          customCANMessages,
          customCANVersion: 1,
          monitoredSignalKeys: pruneMonitoredSignalKeys(
            get().monitoredSignalKeys,
            customCANMessages,
          ),
        }),
      importCustomCANMessages: customCANMessages =>
        set({
          customCANMessages,
          customCANVersion: 1,
          monitoredSignalKeys: pruneMonitoredSignalKeys(
            get().monitoredSignalKeys,
            customCANMessages,
          ),
        }),
      toggleCustomMessageEnabled: (id, enabled) =>
        set({
          customCANMessages: get().customCANMessages.map(message =>
            message.id === id
              ? {...message, enabled: enabled ?? !message.enabled}
              : message,
          ),
        }),
      removeCustomMessage: id => {
        const customCANMessages = get().customCANMessages.filter(
          message => message.id !== id,
        );
        set({
          customCANMessages,
          monitoredSignalKeys: pruneMonitoredSignalKeys(
            get().monitoredSignalKeys,
            customCANMessages,
          ),
        });
      },
      resetCustomCAN: () =>
        set({
          customCANMessages: [],
          customCANVersion: 1,
          monitoredSignalKeys: [],
        }),
      addOrUpdateDashboardCustomCard: config => {
        const cards = get().dashboardCards;
        const existingIndex = cards.findIndex(card => card.id === config.id);
        if (existingIndex >= 0) {
          const next = [...cards];
          next[existingIndex] = {...next[existingIndex], ...config};
          set({dashboardCards: next});
          return;
        }

        set({
          dashboardCards: [
            ...cards,
            {
              ...config,
              type: 'custom-metric',
              order: config.order ?? nextCardOrder(cards),
              visible: config.visible ?? true,
            },
          ],
        });
      },
      removeDashboardCard: cardId =>
        set({
          dashboardCards: get().dashboardCards.filter(card => card.id !== cardId),
        }),
      updateDashboardCard: (cardId, patch) =>
        set({
          dashboardCards: get().dashboardCards.map(card =>
            card.id === cardId ? {...card, ...patch} : card,
          ),
        }),
      addMonitoredSignal: key => {
        const current = get().monitoredSignalKeys;
        if (current.includes(key)) {
          return;
        }
        set({monitoredSignalKeys: [...current, key]});
      },
      removeMonitoredSignal: key =>
        set({
          monitoredSignalKeys: get().monitoredSignalKeys.filter(
            existing => existing !== key,
          ),
        }),
      toggleMonitoredSignal: key => {
        const current = get().monitoredSignalKeys;
        if (current.includes(key)) {
          set({
            monitoredSignalKeys: current.filter(existing => existing !== key),
          });
          return;
        }
        set({monitoredSignalKeys: [...current, key]});
      },
      clearMonitoredSignals: () => set({monitoredSignalKeys: []}),
      setChartTimeWindow: chartTimeWindowSec => set({chartTimeWindowSec}),
      setChartSlots: chartSlots => set({chartSlots: sortChartSlots(chartSlots)}),
      addChartSlot: signalKey => {
        const slots = get().chartSlots;
        if (slots.some(slot => slot.signalKey === signalKey && slot.visible)) {
          return;
        }
        const nextColorIndex = slots.length % CHART_PALETTE.length;
        set({
          chartSlots: sortChartSlots([
            ...slots,
            {
              id: `chart-${signalKey.replace(/[^a-zA-Z0-9_-]/g, '_')}-${Date.now()}`,
              signalKey,
              visible: true,
              order: nextChartOrder(slots),
              color: CHART_PALETTE[nextColorIndex],
            },
          ]),
        });
      },
      removeChartSlot: slotId =>
        set({
          chartSlots: get().chartSlots.filter(slot => slot.id !== slotId),
        }),
      updateChartSlot: (slotId, patch) =>
        set({
          chartSlots: sortChartSlots(
            get().chartSlots.map(slot =>
              slot.id === slotId ? {...slot, ...patch} : slot,
            ),
          ),
        }),
      resetChartLayout: () =>
        set({
          chartTimeWindowSec: DEFAULT_CHART_TIME_WINDOW,
          chartSlots: DEFAULT_CHART_SLOTS,
        }),
    }),
    {
      name: SETTINGS_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      version: 5,
      migrate: (persisted: unknown, version) => {
        const state = persisted as Partial<AppSettings> & {
          dashboardCards?: Array<Partial<DashboardCardConfig> & {id: string; visible: boolean; order: number}>;
        };

        const migratedCards = migrateDashboardCards(
          state.dashboardCards ?? DEFAULT_DASHBOARD_CARDS,
        );

        let base: AppSettings = {
          ...defaultSettings,
          ...state,
          mockDataMode:
            state.mockDataMode ??
            (state.useMockData ? 'inline' : defaultSettings.mockDataMode),
          mockScenario: state.mockScenario ?? 'driving',
          useMockData: state.mockDataMode
            ? state.mockDataMode === 'inline'
            : Boolean(state.useMockData),
          dashboardCards: migratedCards,
          customCANMessages: state.customCANMessages ?? [],
          customCANVersion: state.customCANVersion ?? 1,
          monitoredSignalKeys: state.monitoredSignalKeys ?? [],
          chartTimeWindowSec:
            state.chartTimeWindowSec ?? DEFAULT_CHART_TIME_WINDOW,
          chartSlots: migrateChartSlots(state.chartSlots),
        };

        if (version < 3) {
          base = {
            ...base,
            dashboardCards: migrateDashboardCards(base.dashboardCards),
            customCANMessages: base.customCANMessages ?? [],
            customCANVersion: 1,
          };
        }

        if (version < 4) {
          base = {
            ...base,
            monitoredSignalKeys: base.monitoredSignalKeys ?? [],
          };
        }

        if (version < 5) {
          base = {
            ...base,
            chartTimeWindowSec: DEFAULT_CHART_TIME_WINDOW,
            chartSlots: migrateChartSlots(base.chartSlots),
          };
        }

        return base;
      },
      onRehydrateStorage: () => () => {
        useSettingsStore.setState({hydrated: true});
      },
    },
  ),
);

export function createCustomDashboardCard(
  signalKey: string,
  labelOverride?: string,
  unitOverride?: string,
  precision?: number,
): DashboardCardConfig {
  const option = getSignalOptionByKey(signalKey);
  const id = `custom-${signalKey.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  return {
    id,
    type: 'custom-metric',
    visible: true,
    order: nextCardOrder(useSettingsStore.getState().dashboardCards),
    signalKey,
    labelOverride: labelOverride ?? option?.label ?? signalKey,
    unitOverride: unitOverride ?? option?.unit,
    precision,
  };
}

export function getCustomSignalKeysFromSettings(): string[] {
  return getCustomSignalKeysFromMessages(
    useSettingsStore.getState().customCANMessages,
  );
}

export function findCustomSignalByKey(
  key: string,
  messages: CustomMessageDef[],
): {message: CustomMessageDef; signal: CustomMessageDef['signals'][number]} | null {
  return buildCustomSignalIndex(messages).byKey.get(key) ?? null;
}