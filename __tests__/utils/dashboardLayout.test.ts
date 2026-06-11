import {computeDashboardLayout} from '../../src/utils/dashboardLayout';

describe('computeDashboardLayout', () => {
  it('fits cards and speedometer within a typical iPhone landscape viewport', () => {
    const layout = computeDashboardLayout({
      width: 852,
      height: 393,
      insetTop: 0,
      insetLeft: 59,
      insetRight: 21,
      insetBottom: 21,
      tabBarHeight: 72,
      cardCount: 5,
    });

    expect(layout.speedometerSize).toBeGreaterThanOrEqual(110);
    expect(layout.speedometerSize).toBeLessThanOrEqual(200);
    expect(layout.columns).toBeGreaterThanOrEqual(2);
    expect(layout.cardWidth).toBeGreaterThanOrEqual(108);
    expect(layout.bodyHeight).toBeGreaterThan(180);
    expect(layout.bottomInset).toBeGreaterThan(72);
  });

  it('reduces columns when the right panel is narrow', () => {
    const layout = computeDashboardLayout({
      width: 640,
      height: 360,
      insetTop: 0,
      insetLeft: 44,
      insetRight: 16,
      insetBottom: 16,
      tabBarHeight: 72,
      cardCount: 6,
    });

    expect(layout.columns).toBeLessThanOrEqual(3);
    expect(layout.cardWidth).toBeGreaterThanOrEqual(108);
  });
});