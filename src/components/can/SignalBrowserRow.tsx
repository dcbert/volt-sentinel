import {formatDistanceToNow} from 'date-fns';
import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {SignalOption} from '../../can/registry';
import type {CustomSignalValue} from '../../can/types';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

interface SignalBrowserRowProps {
  option: SignalOption;
  isMonitored: boolean;
  liveValue?: CustomSignalValue;
  onToggle: (key: string) => void;
}

function formatLiveValue(value: number | string | undefined): string {
  if (value === undefined) {
    return '—';
  }
  if (typeof value === 'number') {
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
  }
  return String(value);
}

export const SignalBrowserRow = React.memo(function SignalBrowserRow({
  option,
  isMonitored,
  liveValue,
  onToggle,
}: SignalBrowserRowProps) {
  const {accent} = useTheme();
  const isLive = liveValue?.lastUpdate != null;
  const relativeTime = useMemo(() => {
    if (!liveValue?.lastUpdate) {
      return null;
    }
    return formatDistanceToNow(liveValue.lastUpdate, {addSuffix: true});
  }, [liveValue?.lastUpdate]);

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <View style={styles.labelRow}>
          <Text style={styles.label} numberOfLines={1}>
            {option.label}
          </Text>
          {isLive ? (
            <View style={[styles.liveBadge, {backgroundColor: accent.muted}]}>
              <View style={[styles.liveDot, {backgroundColor: accent.primary}]} />
              <Text style={[styles.liveLabel, {color: accent.primary}]}>Live</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {option.source}
          {option.messageName ? ` · ${option.messageName}` : ''} · {option.key}
          {option.unit ? ` · ${option.unit}` : ''}
        </Text>
        {isLive ? (
          <Text style={styles.liveValue} numberOfLines={1}>
            {formatLiveValue(liveValue?.value)}
            {option.unit ? ` ${option.unit}` : liveValue?.unit ? ` ${liveValue.unit}` : ''}
            {relativeTime ? ` · ${relativeTime}` : ''}
          </Text>
        ) : null}
      </View>

      <Pressable
        onPress={() => onToggle(option.key)}
        style={[
          styles.action,
          isMonitored
            ? {backgroundColor: accent.muted, borderColor: accent.primary}
            : styles.actionIdle,
        ]}
        hitSlop={8}>
        <Text
          style={[
            styles.actionLabel,
            isMonitored ? {color: accent.primary} : styles.actionLabelIdle,
          ]}>
          {isMonitored ? 'Pinned' : 'Pin'}
        </Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 15,
    flexShrink: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    flexShrink: 0,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveLabel: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  liveValue: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 4,
    fontWeight: '600',
  },
  meta: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 4,
  },
  action: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    flexShrink: 0,
  },
  actionIdle: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.12)',
  },
  actionLabel: {
    ...typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  actionLabelIdle: {
    color: palette.textSecondary,
  },
});