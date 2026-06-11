import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {SignalOption} from '../../can/registry';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

interface SignalBrowserRowProps {
  option: SignalOption;
  isMonitored: boolean;
  onToggle: (key: string) => void;
}

export const SignalBrowserRow = React.memo(function SignalBrowserRow({
  option,
  isMonitored,
  onToggle,
}: SignalBrowserRowProps) {
  const {accent} = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.label} numberOfLines={1}>
          {option.label}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {option.source}
          {option.messageName ? ` · ${option.messageName}` : ''} · {option.key}
          {option.unit ? ` · ${option.unit}` : ''}
        </Text>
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
  label: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 15,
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