import {LiquidGlassView} from '@callstack/liquid-glass';
import React from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import type {ExportFormat} from '../../config/logging';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';
import {GlowButton} from '../ui/GlowButton';

interface ExportFormatSheetProps {
  visible: boolean;
  sessionLabel?: string;
  loading?: boolean;
  onClose: () => void;
  onExport: (format: ExportFormat) => void;
}

const FORMATS: Array<{format: ExportFormat; title: string; subtitle: string}> =
  [
    {
      format: 'csv',
      title: 'Decoded Signals CSV',
      subtitle: 'Best for Excel, pandas, and quick plotting',
    },
    {
      format: 'jsonl',
      title: 'Full JSONL',
      subtitle: 'Complete fidelity with raw frames and metadata',
    },
    {
      format: 'asc',
      title: 'Vector ASC',
      subtitle: 'Import into CANoe / CANalyzer',
    },
  ];

export function ExportFormatSheet({
  visible,
  sessionLabel,
  loading = false,
  onClose,
  onExport,
}: ExportFormatSheetProps) {
  const {accent} = useTheme();

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <LiquidGlassView style={styles.sheet} mode="prominent" tintColor="#0A0E17">
          <View style={styles.header}>
            <Text style={styles.title}>Export Log</Text>
            <Pressable onPress={onClose} disabled={loading}>
              <Text style={[styles.close, {color: accent.primary}]}>Close</Text>
            </Pressable>
          </View>

          {sessionLabel ? (
            <Text style={styles.sessionLabel}>{sessionLabel}</Text>
          ) : null}

          <View style={styles.options}>
            {FORMATS.map(option => (
              <View key={option.format} style={styles.optionBlock}>
                <GlowButton
                  title={option.title}
                  onPress={() => onExport(option.format)}
                  disabled={loading}
                  style={styles.optionButton}
                />
                <Text style={styles.optionHint}>{option.subtitle}</Text>
              </View>
            ))}
          </View>
        </LiquidGlassView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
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
  sessionLabel: {
    ...typography.caption,
    color: palette.textMuted,
    marginBottom: spacing.sm,
  },
  options: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  optionBlock: {
    gap: 4,
  },
  optionButton: {
    width: '100%',
  },
  optionHint: {
    ...typography.caption,
    color: palette.textMuted,
    fontSize: 11,
    paddingHorizontal: spacing.xs,
  },
});