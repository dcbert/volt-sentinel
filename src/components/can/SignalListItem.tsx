import {formatDistanceToNow} from 'date-fns';
import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {CustomSignalValue, SignalDef} from '../../can/types';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';

interface SignalListItemProps {
  signalKey: string;
  signalName: string;
  messageName: string;
  unit?: string;
  liveValue?: CustomSignalValue;
  definition?: SignalDef;
  onPress?: () => void;
}

function formatValue(
  value: number | string | undefined,
  precision = 2,
): string {
  if (value === undefined) {
    return '—';
  }
  if (typeof value === 'number') {
    return value.toFixed(precision);
  }
  return String(value);
}

export function SignalListItem({
  signalKey,
  signalName,
  messageName,
  unit,
  liveValue,
  definition,
  onPress,
}: SignalListItemProps) {
  const relativeTime = useMemo(() => {
    if (!liveValue?.lastUpdate) {
      return null;
    }
    return formatDistanceToNow(liveValue.lastUpdate, {addSuffix: true});
  }, [liveValue?.lastUpdate]);

  const content = (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.name}>{signalName}</Text>
        <Text style={styles.meta}>
          {messageName} · {signalKey}
        </Text>
        {definition ? (
          <Text style={styles.bits}>
            bit {definition.startBit} · {definition.bitLength}b ·{' '}
            {definition.byteOrder ?? 'motorola'}
          </Text>
        ) : null}
      </View>
      <View style={styles.valueCol}>
        <Text style={styles.value}>
          {formatValue(liveValue?.value, definition?.precision ?? 2)}
          {unit ? ` ${unit}` : liveValue?.unit ? ` ${liveValue.unit}` : ''}
        </Text>
        {relativeTime ? (
          <Text style={styles.updated}>{relativeTime}</Text>
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={styles.pressable}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 15,
  },
  meta: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 2,
  },
  bits: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 4,
    fontSize: 11,
  },
  valueCol: {
    alignItems: 'flex-end',
  },
  value: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '700',
    fontSize: 16,
  },
  updated: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 4,
    fontSize: 11,
  },
});