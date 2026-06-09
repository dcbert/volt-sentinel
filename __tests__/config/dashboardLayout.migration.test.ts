import {
  DEFAULT_DASHBOARD_CARDS,
  migrateDashboardCards,
} from '../../src/config/dashboardLayout';
import type {DashboardCardConfig} from '../../src/can/types';

describe('dashboardLayout migration', () => {
  it('migrates old v2 cards to include type core', () => {
    const legacy = [
      {id: 'soc', visible: true, order: 0},
      {id: 'range', visible: false, order: 1},
    ];

    const migrated = migrateDashboardCards(legacy);
    expect(migrated[0]).toEqual({
      id: 'soc',
      type: 'core',
      visible: true,
      order: 0,
      signalKey: undefined,
      labelOverride: undefined,
      unitOverride: undefined,
      precision: undefined,
    });
  });

  it('keeps custom-metric cards intact', () => {
    const cards: DashboardCardConfig[] = [
      ...DEFAULT_DASHBOARD_CARDS,
      {
        id: 'custom-CellVoltages_Cell1_V',
        type: 'custom-metric',
        visible: true,
        order: 99,
        signalKey: 'CellVoltages_Cell1_V',
        labelOverride: 'Cell 1',
      },
    ];

    const migrated = migrateDashboardCards(cards);
    expect(migrated.find(card => card.type === 'custom-metric')).toMatchObject({
      signalKey: 'CellVoltages_Cell1_V',
      labelOverride: 'Cell 1',
    });
  });

  it('migration is idempotent', () => {
    const once = migrateDashboardCards(DEFAULT_DASHBOARD_CARDS);
    const twice = migrateDashboardCards(once);
    expect(twice).toEqual(once);
  });
});