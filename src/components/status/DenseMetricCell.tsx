import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {palette} from '../../theme/colors';
import {typography} from '../../theme/typography';

interface DenseMetricCellProps {
  label: string;
  value: string;
  columns: number;
}

export function DenseMetricCell({label, value, columns}: DenseMetricCellProps) {
  return (
    <View style={[styles.cell, {width: `${100 / columns}%`}]}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    paddingHorizontal: 6,
    paddingVertical: 5,
    minWidth: 0,
  },
  label: {
    ...typography.caption,
    color: palette.textMuted,
    fontSize: 9,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  value: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
    fontSize: 13,
    marginTop: 1,
    textTransform: 'capitalize',
  },
});