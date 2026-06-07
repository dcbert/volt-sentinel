import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {
  AppSettings,
  DashboardCardConfig,
  MockDataMode,
  MockScenario,
} from '../types/settings';
import {DEFAULT_DASHBOARD_CARDS} from '../config/dashboardLayout';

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
}

function sortCards(cards: DashboardCardConfig[]): DashboardCardConfig[] {
  return [...cards].sort((a, b) => a.order - b.order);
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
    }),
    {
      name: SETTINGS_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persisted: unknown) => {
        const state = persisted as Partial<AppSettings>;
        return {
          ...defaultSettings,
          ...state,
          mockDataMode:
            state.mockDataMode ??
            (state.useMockData ? 'inline' : defaultSettings.mockDataMode),
          mockScenario: state.mockScenario ?? 'driving',
          useMockData: state.mockDataMode
            ? state.mockDataMode === 'inline'
            : Boolean(state.useMockData),
        };
      },
      onRehydrateStorage: () => () => {
        useSettingsStore.setState({hydrated: true});
      },
    },
  ),
);