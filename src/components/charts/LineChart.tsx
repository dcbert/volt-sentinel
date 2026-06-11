import React, {useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Stop,
  Line as SvgLine,
} from 'react-native-svg';
import type {ChartPoint} from '../../types/charts';
import {buildAreaPath, buildLinePath} from '../../utils/chartPath';

interface LineChartProps {
  points: readonly ChartPoint[];
  width: number;
  height: number;
  minY: number;
  maxY: number;
  color: string;
  gradientId: string;
}

const GRID_LINES = 3;

export const LineChart = React.memo(function LineChart({
  points,
  width,
  height,
  minY,
  maxY,
  color,
  gradientId,
}: LineChartProps) {
  const linePath = useMemo(
    () => buildLinePath(points, width, height, minY, maxY),
    [height, maxY, minY, points, width],
  );

  const areaPath = useMemo(
    () => buildAreaPath(linePath, width, height),
    [height, linePath, width],
  );

  const grid = useMemo(() => {
    const padding = 6;
    const plotH = Math.max(1, height - padding * 2);
    return Array.from({length: GRID_LINES + 1}, (_, index) => {
      const y = padding + (plotH / GRID_LINES) * index;
      return (
        <SvgLine
          key={index}
          x1={padding}
          x2={width - padding}
          y1={y}
          y2={y}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={1}
        />
      );
    });
  }, [height, width]);

  if (!linePath) {
    return <View style={[styles.empty, {width, height}]} />;
  }

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <Stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </LinearGradient>
      </Defs>
      {grid}
      <Path d={areaPath} fill={`url(#${gradientId})`} />
      <Path
        d={linePath}
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
});

const styles = StyleSheet.create({
  empty: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
  },
});