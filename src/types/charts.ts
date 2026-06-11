export type ChartTimeWindowSec = 30 | 60 | 180 | 300;

export interface ChartSlotConfig {
  id: string;
  signalKey: string;
  visible: boolean;
  order: number;
  color?: string;
  labelOverride?: string;
}

export interface ChartPoint {
  t: number;
  v: number;
}

export interface ChartSeriesSnapshot {
  key: string;
  points: ChartPoint[];
  min: number;
  max: number;
  latest: number | null;
  unit: string;
  label: string;
}