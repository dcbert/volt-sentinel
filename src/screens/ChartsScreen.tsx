import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {ChartCard} from '../components/charts/ChartCard';
import {ChartSignalPicker} from '../components/charts/ChartSignalPicker';
import {ConnectionDot} from '../components/ui/ConnectionDot';
import {ScreenFrame} from '../components/ui/ScreenFrame';
import {ScreenScrollView} from '../components/ui/ScreenScrollView';
import {CHART_TIME_WINDOWS} from '../config/charts';
import {useOrientation} from '../hooks/useOrientation';
import {useScreenPadding} from '../hooks/useScreenPadding';
import {useSettingsStore} from '../store/useSettingsStore';
import {useVehicleStore} from '../store/useVehicleStore';
import type {ChartTimeWindowSec} from '../types/charts';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import {useTheme} from '../theme/useTheme';

function WindowChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const {accent} = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && {borderColor: accent.primary, backgroundColor: accent.muted}]}>
      <Text style={[styles.chipLabel, active && {color: accent.primary}]}>{label}</Text>
    </Pressable>
  );
}

export function ChartsScreen() {
  const {accent} = useTheme();
  const {isLandscape, width} = useOrientation();
  const {insets} = useScreenPadding();
  const connectionStatus = useVehicleStore(state => state.connectionStatus);
  const chartTimeWindowSec = useSettingsStore(state => state.chartTimeWindowSec);
  const chartSlots = useSettingsStore(state => state.chartSlots);
  const setChartTimeWindow = useSettingsStore(state => state.setChartTimeWindow);
  const resetChartLayout = useSettingsStore(state => state.resetChartLayout);

  const [pickerVisible, setPickerVisible] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);

  const visibleSlots = useMemo(
    () => [...chartSlots].filter(slot => slot.visible).sort((a, b) => a.order - b.order),
    [chartSlots],
  );

  const landscapeCardWidth = useMemo(() => {
    const contentWidth =
      width - (insets.left + insets.right + spacing.screenPadding * 2);
    return Math.floor((contentWidth - spacing.sm) / 2);
  }, [insets.left, insets.right, width]);

  const openAddPicker = () => {
    setEditingSlotId(null);
    setPickerVisible(true);
  };

  const openEditPicker = (slotId: string) => {
    setEditingSlotId(slotId);
    setPickerVisible(true);
  };

  const closePicker = () => {
    setPickerVisible(false);
    setEditingSlotId(null);
  };

  const windowLabel =
    CHART_TIME_WINDOWS.find(option => option.value === chartTimeWindowSec)?.label ??
    `${chartTimeWindowSec}s`;

  return (
    <ScreenFrame>
      <ScreenScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.title}>CHARTS</Text>
            <Text style={styles.subtitle}>
              Live trends · {windowLabel} window · 2 samples/s
            </Text>
          </View>
          <ConnectionDot status={connectionStatus} />
        </View>

        <View style={styles.controls}>
          <View style={styles.chipRow}>
            {CHART_TIME_WINDOWS.map(option => (
              <WindowChip
                key={option.value}
                label={option.label}
                active={chartTimeWindowSec === option.value}
                onPress={() => setChartTimeWindow(option.value as ChartTimeWindowSec)}
              />
            ))}
          </View>
          <View style={styles.actionRow}>
            <Pressable onPress={openAddPicker} hitSlop={8}>
              <Text style={[styles.action, {color: accent.primary}]}>
                {isLandscape ? 'Add' : 'Add chart'}
              </Text>
            </Pressable>
            <Pressable onPress={resetChartLayout} hitSlop={8}>
              <Text style={styles.actionMuted}>
                {isLandscape ? 'Reset' : 'Reset layout'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.chartGrid, isLandscape && styles.chartGridLandscape]}>
          {visibleSlots.map(slot => (
            <View
              key={slot.id}
              style={isLandscape ? {width: landscapeCardWidth} : styles.chartItemPortrait}>
              <ChartCard
                slot={slot}
                windowSec={chartTimeWindowSec}
                onPress={() => openEditPicker(slot.id)}
                compact={isLandscape}
              />
            </View>
          ))}
        </View>

        {connectionStatus !== 'connected' ? (
          <Text style={styles.hint}>Connect to OBD to start charting live data.</Text>
        ) : null}
      </ScreenScrollView>

      <ChartSignalPicker
        visible={pickerVisible}
        editingSlotId={editingSlotId}
        onClose={closePicker}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 2,
  },
  controls: {
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  chipLabel: {
    ...typography.caption,
    color: palette.textSecondary,
    fontWeight: '700',
    fontSize: 11,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'center',
  },
  action: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 11,
  },
  actionMuted: {
    ...typography.caption,
    color: palette.textMuted,
    fontWeight: '600',
    fontSize: 11,
  },
  chartGrid: {
    gap: spacing.sm,
  },
  chartGridLandscape: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    alignContent: 'flex-start',
  },
  chartItemPortrait: {
    width: '100%',
  },
  hint: {
    ...typography.caption,
    color: palette.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.xs,
  },
});