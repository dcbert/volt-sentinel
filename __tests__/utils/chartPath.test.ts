import {
  buildLinePath,
  decimatePoints,
} from '../../src/utils/chartPath';

describe('chartPath', () => {
  it('decimates long series for rendering', () => {
    const points = Array.from({length: 240}, (_, index) => ({
      t: index * 500,
      v: Math.sin(index / 10),
    }));

    const decimated = decimatePoints(points, 120);
    expect(decimated).toHaveLength(120);
    expect(decimated[0]).toEqual(points[0]);
    expect(decimated[decimated.length - 1]).toEqual(points[points.length - 1]);
  });

  it('builds an SVG path for chart points', () => {
    const path = buildLinePath(
      [
        {t: 0, v: 0},
        {t: 1000, v: 10},
        {t: 2000, v: 5},
      ],
      200,
      100,
      0,
      10,
    );

    expect(path.startsWith('M')).toBe(true);
    expect(path.includes('L')).toBe(true);
  });
});