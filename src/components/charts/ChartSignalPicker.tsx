import {LiquidGlassView} from '@callstack/liquid-glass';
import React, {useMemo} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CHART_PALETTE,
  DEFAULT_CHARTABLE_CORE_KEYS,
  getChartSignalLabel,
  getChartSignalUnit,
} from '../../config/charts';
import {getAllAvailableSignalOptions} from '../../can/registry';
import {useSettingsStore} from '../../store/useSettingsStore';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

interface ChartSignalPickerProps {
  visible: boolean;
  editingSlotId?: string | null;
  onClose: () => void;
}

export function ChartSignalPicker({
  visible,
  editingSlotId,
  onClose,
}: ChartSignalPickerProps) {
  const {accent} = useTheme();
  const units = useSettingsStore(state => state.units);
  const chartSlots = useSettingsStore(state => state.chartSlots);
  const addChartSlot = useSettingsStore(state => state.addChartSlot);
  const updateChartSlot = useSettingsStore(state => state.updateChartSlot);
  const removeChartSlot = useSettingsStore(state => state.removeChartSlot);

  const usedKeys = useMemo(
    () => new Set(chartSlots.filter(slot => slot.visible).map(slot => slot.signalKey)),
    [chartSlots],
  );

  const options = useMemo(() => {
    const core = DEFAULT_CHARTABLE_CORE_KEYS.map(key => ({
      key,
      label: getChartSignalLabel(key),
      unit: getChartSignalUnit(key, units),
      group: 'Core',
    }));

    const registry = getAllAvailableSignalOptions()
      .filter(option => option.source === 'custom')
      .map(option => ({
        key: option.key,
        label: option.label,
        unit: option.unit ?? '',
        group: 'Custom',
      }));

    return [...core, ...registry];
  }, [units]);

  const handleSelect = (signalKey: string) => {
    if (editingSlotId) {
      const index = chartSlots.findIndex(slot => slot.id === editingSlotId);
      updateChartSlot(editingSlotId, {
        signalKey,
        color: CHART_PALETTE[index % CHART_PALETTE.length],
      });
    } else {
      addChartSlot(signalKey);
    }
    onClose();
  };

  const editingSlot = editingSlotId
    ? chartSlots.find(slot => slot.id === editingSlotId)
    : null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <LiquidGlassView style={styles.sheet} tintColor="#0A0E17">
          <View style={styles.header}>
            <Text style={styles.title}>
              {editingSlot ? 'Change chart signal' : 'Add chart'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={[styles.close, {color: accent.primary}]}>Close</Text>
            </Pressable>
          </View>

          {editingSlot ? (
            <Pressable
              onPress={() => {
                removeChartSlot(editingSlot.id);
                onClose();
              }}>
              <Text style={styles.remove}>Remove this chart</Text>
            </Pressable>
          ) : null}

          <ScrollView contentContainerStyle={styles.list}>
            {options.map(option => {
              const active =
                editingSlot?.signalKey === option.key ||
                (!editingSlot && usedKeys.has(option.key));
              return (
                <Pressable
                  key={option.key}
                  style={[styles.row, active && styles.rowActive]}
                  onPress={() => handleSelect(option.key)}
                  disabled={!editingSlot && usedKeys.has(option.key)}>
                  <View style={styles.rowText}>
                    <Text style={styles.rowLabel}>{option.label}</Text>
                    <Text style={styles.rowMeta}>
                      {option.group}
                      {option.unit ? ` · ${option.unit}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.pick, {color: accent.primary}]}>
                    {active ? 'Selected' : 'Use'}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </LiquidGlassView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.62)',
  },
  sheet: {
    maxHeight: '78%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  close: {
    ...typography.caption,
    fontWeight: '700',
  },
  remove: {
    ...typography.caption,
    color: palette.danger,
    fontWeight: '700',
  },
  list: {
    gap: spacing.xs,
    paddingBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  rowActive: {
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    paddingRight: spacing.sm,
  },
  rowLabel: {
    ...typography.body,
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  rowMeta: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 2,
  },
  pick: {
    ...typography.caption,
    fontWeight: '700',
  },
});