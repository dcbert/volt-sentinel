import {LiquidGlassView} from '@callstack/liquid-glass';
import React, {useMemo} from 'react';
import {LayoutChangeEvent, Pressable, StyleSheet, Text, View} from 'react-native';
import type {ChartSlotConfig, ChartTimeWindowSec} from '../../types/charts';
import {chartHistoryService} from '../../services/ChartHistoryService';
import {useChartStore} from '../../store/useChartStore';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {LineChart} from './LineChart';

interface ChartCardProps {
  slot: ChartSlotConfig;
  windowSec: ChartTimeWindowSec;
  onPress?: () => void;
  compact?: boolean;
}

export const ChartCard = React.memo(function ChartCard({
  slot,
  windowSec,
  onPress,
  compact = false,
}: ChartCardProps) {
  const revision = useChartStore(state => state.revision);
  const [chartSize, setChartSize] = React.useState({width: 0, height: 0});

  const series = useMemo(
    () =>
      chartHistoryService.getSeries(
        slot.signalKey,
        windowSec,
        slot.labelOverride,
      ),
    // revision intentionally busts cache when chart buffers update
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [revision, slot.labelOverride, slot.signalKey, windowSec],
  );

  const onLayout = (event: LayoutChangeEvent) => {
    const {width, height} = event.nativeEvent.layout;
    if (width !== chartSize.width || height !== chartSize.height) {
      setChartSize({width, height});
    }
  };

  const latestText =
    series.latest == null
      ? '—'
      : `${series.latest.toFixed(
          Math.abs(series.latest) >= 100 ? 0 : 1,
        )}${series.unit ? ` ${series.unit}` : ''}`;

  const rangeText =
    series.points.length > 0
      ? `${series.min.toFixed(1)} – ${series.max.toFixed(1)}`
      : 'Waiting for data…';

  const content = (
    <LiquidGlassView
      style={[styles.card, compact && styles.cardCompact]}
      tintColor="#0A0E17">
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={1}>
            {series.label}
          </Text>
          <Text style={styles.range}>{rangeText}</Text>
        </View>
        <Text style={[styles.value, {color: slot.color ?? palette.accel}]}>
          {latestText}
        </Text>
      </View>

      <View
        style={[styles.chartWrap, compact ? styles.chartWrapCompact : styles.chartWrapRegular]}
        onLayout={onLayout}>
        {chartSize.width > 0 && chartSize.height > 0 ? (
          <LineChart
            points={series.points}
            width={chartSize.width}
            height={chartSize.height}
            minY={series.min}
            maxY={series.max}
            color={slot.color ?? palette.accel}
            gradientId={`chart-grad-${slot.id}`}
          />
        ) : null}
      </View>
    </LiquidGlassView>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={styles.pressable}>
        {content}
      </Pressable>
    );
  }

  return content;
});

const styles = StyleSheet.create({
  pressable: {
    minWidth: 0,
  },
  card: {
    borderRadius: 18,
    padding: spacing.md,
    gap: spacing.sm,
    minWidth: 0,
  },
  cardCompact: {
    padding: spacing.sm + 2,
    borderRadius: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.label,
    color: palette.textSecondary,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  titleCompact: {
    fontSize: 10,
  },
  range: {
    ...typography.caption,
    color: palette.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
    includeFontPadding: false,
  },
  chartWrap: {
    width: '100%',
  },
  chartWrapRegular: {
    height: 148,
  },
  chartWrapCompact: {
    height: 118,
  },
});