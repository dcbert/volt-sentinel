import {LiquidGlassView} from '@callstack/liquid-glass';
import React from 'react';
import {Pressable, StyleSheet, Switch, Text, View} from 'react-native';
import type {CustomMessageDef} from '../../can/types';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

interface CustomMessageCardProps {
  message: CustomMessageDef;
  onToggleEnabled: (enabled: boolean) => void;
  onViewSignals: () => void;
  onRemove: () => void;
}

export function CustomMessageCard({
  message,
  onToggleEnabled,
  onViewSignals,
  onRemove,
}: CustomMessageCardProps) {
  const {accent} = useTheme();
  const hexId = `0x${message.id.toString(16).toUpperCase()}`;

  return (
    <LiquidGlassView style={styles.card} effect="regular" tintColor="#0A0E17">
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.hexId}>{hexId}</Text>
          <Text style={styles.name}>{message.name}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{message.signals.length}</Text>
          </View>
        </View>
        <Switch
          value={message.enabled}
          onValueChange={onToggleEnabled}
          trackColor={{false: '#333', true: accent.muted}}
          thumbColor={message.enabled ? accent.primary : '#888'}
        />
      </View>

      {message.category ? (
        <Text style={styles.category}>{message.category}</Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable onPress={onViewSignals}>
          <Text style={[styles.action, {color: accent.primary}]}>
            View Signals ›
          </Text>
        </Pressable>
        <Pressable onPress={onRemove}>
          <Text style={styles.remove}>Remove</Text>
        </Pressable>
      </View>
    </LiquidGlassView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: 20,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  hexId: {
    ...typography.label,
    color: palette.textSecondary,
    fontWeight: '700',
  },
  name: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    ...typography.caption,
    color: palette.textSecondary,
    fontWeight: '700',
  },
  category: {
    ...typography.caption,
    color: palette.textMuted,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  action: {
    ...typography.caption,
    fontWeight: '700',
  },
  remove: {
    ...typography.caption,
    color: '#FF6B6B',
    fontWeight: '600',
  },
});