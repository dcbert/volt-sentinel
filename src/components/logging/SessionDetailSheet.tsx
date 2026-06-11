import {LiquidGlassView} from '@callstack/liquid-glass';
import {format} from 'date-fns';
import React from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import type {LogSessionMetadata} from '../../config/logging';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';
import {formatBytes, formatDuration, formatFrameCount} from '../../utils/loggingFormat';
import {GlowButton} from '../ui/GlowButton';

interface SessionDetailSheetProps {
  visible: boolean;
  session: LogSessionMetadata | null;
  onClose: () => void;
  onExport: () => void;
  onDelete: () => void;
  deleting?: boolean;
}

export function SessionDetailSheet({
  visible,
  session,
  onClose,
  onExport,
  onDelete,
  deleting = false,
}: SessionDetailSheetProps) {
  const {accent} = useTheme();
  if (!session) {
    return null;
  }

  const startDate = new Date(session.startTime);
  const endDate = session.endTime ? new Date(session.endTime) : null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <LiquidGlassView style={styles.sheet} effect="regular" tintColor="#0A0E17">
          <View style={styles.header}>
            <Text style={styles.title}>Session Details</Text>
            <Pressable onPress={onClose} disabled={deleting}>
              <Text style={[styles.close, {color: accent.primary}]}>Close</Text>
            </Pressable>
          </View>

          <Text style={styles.sessionId}>{session.sessionId}</Text>

          <DetailRow
            label="Started"
            value={format(startDate, 'MMM d, yyyy HH:mm:ss')}
          />
          {endDate ? (
            <DetailRow
              label="Ended"
              value={format(endDate, 'MMM d, yyyy HH:mm:ss')}
            />
          ) : null}
          <DetailRow
            label="Duration"
            value={formatDuration(session.stats.durationSec)}
          />
          <DetailRow
            label="Frames"
            value={formatFrameCount(session.stats.totalRawFrames)}
          />
          <DetailRow
            label="Decoded batches"
            value={String(session.stats.totalDecodedBatches)}
          />
          <DetailRow
            label="Size"
            value={formatBytes(session.stats.approxSizeBytes)}
          />
          <DetailRow label="Connection" value={session.connectionMode} />

          {session.loadedCustomMessages.length > 0 ? (
            <Text style={styles.customHint}>
              {session.loadedCustomMessages.length} custom message
              {session.loadedCustomMessages.length === 1 ? '' : 's'} active
            </Text>
          ) : null}

          <GlowButton title="EXPORT" onPress={onExport} disabled={deleting} />
          <Pressable
            onPress={onDelete}
            disabled={deleting}
            style={[styles.deleteButton, deleting && styles.deleteDisabled]}>
            <Text style={styles.deleteLabel}>
              {deleting ? 'Deleting…' : 'Delete Session'}
            </Text>
          </Pressable>
        </LiquidGlassView>
      </View>
    </Modal>
  );
}

function DetailRow({label, value}: {label: string; value: string}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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
    marginBottom: spacing.xs,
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
  sessionId: {
    ...typography.caption,
    color: palette.textMuted,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  rowLabel: {
    ...typography.caption,
    color: palette.textMuted,
  },
  rowValue: {
    ...typography.caption,
    color: palette.textPrimary,
    fontWeight: '600',
    textTransform: 'capitalize',
    flexShrink: 1,
    textAlign: 'right',
  },
  customHint: {
    ...typography.caption,
    color: palette.textSecondary,
    marginVertical: spacing.xs,
  },
  deleteButton: {
    marginTop: spacing.sm,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  deleteDisabled: {
    opacity: 0.5,
  },
  deleteLabel: {
    ...typography.caption,
    color: '#FF6B6B',
    fontWeight: '700',
  },
});