import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {ConnectionStatus} from '../../types/can';
import {palette} from '../../theme/colors';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

interface ConnectionDotProps {
  status: ConnectionStatus;
  label?: string;
}

export function ConnectionDot({status, label}: ConnectionDotProps) {
  const {accent} = useTheme();
  const isLive = status === 'connected';
  const color = isLive ? accent.primary : palette.danger;

  return (
    <View style={styles.row}>
      <View style={[styles.dot, {backgroundColor: color, shadowColor: color}]} />
      <Text style={styles.text}>
        {label ?? (isLive ? 'LIVE' : status.toUpperCase())}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  text: {
    ...typography.label,
    color: palette.textSecondary,
  },
});