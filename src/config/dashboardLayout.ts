import type { DashboardCardConfig } from '../types/settings';

export const DASHBOARD_CARD_IDS = [
  'soc',
  'range',
  'rearTorque',
  'batteryTemp',
  'gear',
  'frontTorque',
  'ambientTemp',
  'odometer',
] as const;

export type DashboardCardId = (typeof DASHBOARD_CARD_IDS)[number];

export const DEFAULT_DASHBOARD_CARDS: DashboardCardConfig[] = [
  {id: 'soc', visible: true, order: 0},
  {id: 'range', visible: true, order: 1},
  {id: 'rearTorque', visible: true, order: 2},
  {id: 'batteryTemp', visible: true, order: 3},
  {id: 'gear', visible: true, order: 4},
  {id: 'frontTorque', visible: false, order: 5},
  {id: 'ambientTemp', visible: false, order: 6},
  {id: 'odometer', visible: false, order: 7},
];

export const DASHBOARD_CARD_LABELS: Record<DashboardCardId, string> = {
  soc: 'State of Charge',
  range: 'Estimated Range',
  rearTorque: 'Rear Torque',
  batteryTemp: 'Battery Temp',
  gear: 'Gear',
  frontTorque: 'Front Torque',
  ambientTemp: 'Ambient Temp',
  odometer: 'Odometer',
};