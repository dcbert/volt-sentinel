import type {CustomMessageDef, DashboardCardConfig} from '../can/types';
import type {ChartSlotConfig, ChartTimeWindowSec} from './charts';

export type {DashboardCardConfig};

export type UnitSystem = 'metric' | 'imperial';

export type ThemeAccent = 'cyan' | 'blue' | 'violet' | 'green';

export interface ConnectionConfig {
  host: string;
  port: number;
}

export type MockDataMode = 'off' | 'inline' | 'server';
export type MockScenario = 'driving' | 'charging' | 'parked';

export interface AppSettings {
  units: UnitSystem;
  accent: ThemeAccent;
  connection: ConnectionConfig;
  loggingEnabled: boolean;
  /** @deprecated use mockDataMode */
  useMockData: boolean;
  mockDataMode: MockDataMode;
  mockScenario: MockScenario;
  dashboardCards: DashboardCardConfig[];
  customCANMessages: CustomMessageDef[];
  customCANVersion: number;
  /** Custom signal keys pinned to the Status tab */
  monitoredSignalKeys: string[];
  chartTimeWindowSec: ChartTimeWindowSec;
  chartSlots: ChartSlotConfig[];
}