import {LiquidGlassView} from '@callstack/liquid-glass';
import React, {useEffect} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {STORAGE_WARNING_BYTES} from '../../config/logging';
import {useLoggingStore} from '../../store/useLoggingStore';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';
import {
  formatBytes,
  formatDuration,
  formatFrameCount,
  formatRate,
} from '../../utils/loggingFormat';
import {GlowButton} from '../ui/GlowButton';

export function LoggingStatusCard() {
  const {accent} = useTheme();
  const isLogging = useLoggingStore(state => state.isLogging);
  const isPaused = useLoggingStore(state => state.isPaused);
  const liveStats = useLoggingStore(state => state.liveStats);
  const totalStorageBytes = useLoggingStore(state => state.totalStorageBytes);
  const startSession = useLoggingStore(state => state.startSession);
  const pauseSession = useLoggingStore(state => state.pauseSession);
  const resumeSession = useLoggingStore(state => state.resumeSession);
  const stopSession = useLoggingStore(state => state.stopSession);

  const [busy, setBusy] = React.useState(false);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isLogging && !isPaused) {
      pulse.value = withRepeat(
        withTiming(0.35, {duration: 900, easing: Easing.inOut(Easing.ease)}),
        -1,
        true,
      );
    } else {
      pulse.value = withTiming(1, {duration: 200});
    }
  }, [isLogging, isPaused, pulse]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  const statusLabel = !isLogging
    ? 'IDLE'
    : isPaused
      ? 'PAUSED'
      : `RECORDING • ${formatFrameCount(liveStats.framesLogged)} frames • ${formatDuration(liveStats.durationSec)}`;

  const handleStart = async () => {
    setBusy(true);
    try {
      await startSession();
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    setBusy(true);
    try {
      await stopSession();
    } finally {
      setBusy(false);
    }
  };

  const showStorageWarning = totalStorageBytes >= STORAGE_WARNING_BYTES;

  return (
    <LiquidGlassView style={styles.card} mode="regular" tintColor="#0A0E17">
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          {isLogging && !isPaused ? (
            <Animated.View style={[styles.recordDot, dotStyle]} />
          ) : null}
          <Text style={styles.title}>CAN Bus Logging</Text>
        </View>
        <Text
          style={[
            styles.status,
            isLogging && !isPaused && {color: '#FF5A5A'},
            isPaused && {color: palette.textMuted},
          ]}>
          {statusLabel}
        </Text>
      </View>

      {isLogging ? (
        <View style={styles.statsRow}>
          <StatPill label="Elapsed" value={formatDuration(liveStats.durationSec)} />
          <StatPill
            label="Frames"
            value={formatFrameCount(liveStats.framesLogged)}
          />
          <StatPill
            label="Size"
            value={formatBytes(liveStats.bytesWritten)}
          />
          <StatPill label="Rate" value={formatRate(liveStats.framesPerSec)} />
        </View>
      ) : null}

      {showStorageWarning ? (
        <Text style={styles.warning}>
          Log storage is large ({formatBytes(totalStorageBytes)}). Consider
          exporting and deleting old sessions.
        </Text>
      ) : null}

      <Text style={styles.hint}>
        Logs are stored locally as JSONL. Export for Python, Excel, or Vector
        tools.
      </Text>

      {!isLogging ? (
        <GlowButton
          title="START LOGGING"
          onPress={handleStart}
          loading={busy}
        />
      ) : (
        <View style={styles.controls}>
          <GlowButton
            title={isPaused ? 'RESUME' : 'PAUSE'}
            onPress={isPaused ? resumeSession : pauseSession}
            disabled={busy}
            style={styles.controlButton}
          />
          <Pressable
            onPress={handleStop}
            disabled={busy}
            style={[styles.stopButton, busy && styles.stopDisabled]}>
            {busy ? (
              <ActivityIndicator color="#FF6B6B" />
            ) : (
              <Text style={styles.stopLabel}>STOP & SAVE</Text>
            )}
          </Pressable>
        </View>
      )}
    </LiquidGlassView>
  );
}

function StatPill({label, value}: {label: string; value: string}) {
  const {accent} = useTheme();
  return (
    <View style={styles.statPill}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, {color: accent.primary}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: 20,
    gap: spacing.md,
  },
  headerRow: {
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  recordDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
    shadowColor: '#FF3B30',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 0},
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  status: {
    ...typography.caption,
    color: palette.textSecondary,
    fontWeight: '600',
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statPill: {
    minWidth: '47%',
    flexGrow: 1,
    padding: spacing.sm,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statLabel: {
    ...typography.caption,
    color: palette.textMuted,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statValue: {
    ...typography.body,
    fontWeight: '700',
    marginTop: 2,
  },
  warning: {
    ...typography.caption,
    color: '#FFB84D',
  },
  hint: {
    ...typography.caption,
    color: palette.textMuted,
    lineHeight: 18,
  },
  controls: {
    gap: spacing.sm,
  },
  controlButton: {
    width: '100%',
  },
  stopButton: {
    minHeight: 52,
    borderRadius: spacing.buttonRadius,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 107, 0.6)',
    backgroundColor: 'rgba(255, 107, 107, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopDisabled: {
    opacity: 0.5,
  },
  stopLabel: {
    ...typography.subtitle,
    color: '#FF6B6B',
    fontSize: 14,
    letterSpacing: 2.5,
    fontWeight: '600',
  },
});