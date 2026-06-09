import type {DashboardCardConfig} from '../can/types';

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
  {id: 'soc', type: 'core', visible: true, order: 0},
  {id: 'range', type: 'core', visible: true, order: 1},
  {id: 'rearTorque', type: 'core', visible: true, order: 2},
  {id: 'batteryTemp', type: 'core', visible: true, order: 3},
  {id: 'gear', type: 'core', visible: true, order: 4},
  {id: 'frontTorque', type: 'core', visible: false, order: 5},
  {id: 'ambientTemp', type: 'core', visible: false, order: 6},
  {id: 'odometer', type: 'core', visible: false, order: 7},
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

export function migrateDashboardCards(
  cards: Array<Partial<DashboardCardConfig> & {id: string; visible: boolean; order: number}>,
): DashboardCardConfig[] {
  return cards.map(card => ({
    id: card.id,
    type: card.type ?? 'core',
    visible: card.visible,
    order: card.order,
    signalKey: card.signalKey,
    labelOverride: card.labelOverride,
    unitOverride: card.unitOverride,
    precision: card.precision,
  }));
}

export function getAllCoreCardOptions(): Array<{id: DashboardCardId; label: string}> {
  return DASHBOARD_CARD_IDS.map(id => ({
    id,
    label: DASHBOARD_CARD_LABELS[id],
  }));
}

export function getCardLabel(card: DashboardCardConfig): string {
  if (card.labelOverride) {
    return card.labelOverride;
  }
  if (card.type === 'core' && DASHBOARD_CARD_IDS.includes(card.id as DashboardCardId)) {
    return DASHBOARD_CARD_LABELS[card.id as DashboardCardId];
  }
  return card.signalKey ?? card.id;
}