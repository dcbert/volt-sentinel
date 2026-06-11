import type {ChartPoint} from '../types/charts';

export function decimatePoints(
  points: readonly ChartPoint[],
  maxPoints: number,
): ChartPoint[] {
  if (points.length <= maxPoints) {
    return [...points];
  }

  const result: ChartPoint[] = [];
  const stride = (points.length - 1) / (maxPoints - 1);

  for (let i = 0; i < maxPoints; i++) {
    result.push(points[Math.round(i * stride)]);
  }

  return result;
}

export function buildLinePath(
  points: readonly ChartPoint[],
  width: number,
  height: number,
  minY: number,
  maxY: number,
  padding = 6,
): string {
  if (points.length === 0 || width <= 0 || height <= 0) {
    return '';
  }

  const plotW = Math.max(1, width - padding * 2);
  const plotH = Math.max(1, height - padding * 2);
  const rangeY = Math.max(maxY - minY, 1e-6);
  const t0 = points[0].t;
  const t1 = points[points.length - 1].t;
  const rangeT = Math.max(t1 - t0, 1);

  return points
    .map((point, index) => {
      const x = padding + ((point.t - t0) / rangeT) * plotW;
      const y =
        padding + plotH - ((point.v - minY) / rangeY) * plotH;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function buildAreaPath(
  linePath: string,
  width: number,
  height: number,
  padding = 6,
): string {
  if (!linePath) {
    return '';
  }

  const baseline = height - padding;
  const startX = padding;
  return `${linePath} L${width - padding},${baseline} L${startX},${baseline} Z`;
}