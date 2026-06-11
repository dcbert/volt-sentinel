import {LiquidGlassView} from '@callstack/liquid-glass';
import {format} from 'date-fns';
import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {LogSessionMetadata} from '../../config/logging';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';
import {formatBytes, formatDuration, formatFrameCount} from '../../utils/loggingFormat';

interface LogSessionCardProps {
  session: LogSessionMetadata;
  recent?: boolean;
  onPress: () => void;
}

function connectionBadgeLabel(mode: LogSessionMetadata['connectionMode']): string {
  switch (mode) {
    case 'live':
      return 'Live';
    case 'mock-inline':
      return 'Mock';
    case 'mock-server':
      return 'Mock Server';
    default:
      return mode;
  }
}

export function LogSessionCard({session, recent, onPress}: LogSessionCardProps) {
  const {accent} = useTheme();
  const startDate = new Date(session.startTime);
  const duration =
    session.stats.durationSec ||
    (session.endTime
      ? (new Date(session.endTime).getTime() - startDate.getTime()) / 1000
      : 0);

  return (
    <Pressable onPress={onPress}>
      <LiquidGlassView
        style={[
          styles.card,
          recent && {borderColor: accent.primary, borderWidth: 1},
        ]}
        effect="regular"
        tintColor="#0A0E17">
        <View style={styles.header}>
          <Text style={styles.date}>
            {format(startDate, 'MMM d, yyyy · HH:mm')}
          </Text>
          <View style={[styles.badge, {backgroundColor: accent.muted}]}>
            <Text style={[styles.badgeText, {color: accent.primary}]}>
              {connectionBadgeLabel(session.connectionMode)}
            </Text>
          </View>
        </View>

        <Text style={styles.meta}>
          {formatDuration(duration)} · {formatFrameCount(session.stats.totalRawFrames)}{' '}
          frames · {formatBytes(session.stats.approxSizeBytes)}
        </Text>

        {session.incomplete || !session.endTime ? (
          <Text style={styles.incomplete}>Incomplete session</Text>
        ) : null}
      </LiquidGlassView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: 16,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  date: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  meta: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: spacing.xs,
  },
  incomplete: {
    ...typography.caption,
    color: '#FFB84D',
    marginTop: spacing.xs,
  },
});