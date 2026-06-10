import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {palette} from '../../theme/colors';
import {typography} from '../../theme/typography';

interface GenericMetricCardProps {
  label: string;
  value: number | string | undefined;
  unit?: string;
  precision?: number;
}

export function GenericMetricCard({
  label,
  value,
  unit,
  precision = 1,
}: GenericMetricCardProps) {
  const isNumber = typeof value === 'number';
  const displayValue =
    value === undefined
      ? '—'
      : isNumber
        ? value.toFixed(precision)
        : String(value);

  return (
    <View>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Text style={styles.bigValue}>{displayValue}</Text>
      {unit ? <Text style={styles.unit}>{unit}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.label,
    color: palette.textMuted,
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  bigValue: {
    fontSize: 26,
    fontWeight: '700',
    color: palette.textPrimary,
    includeFontPadding: false,
    marginTop: 2,
  },
  unit: {
    ...typography.caption,
    color: palette.textSecondary,
    marginTop: 4,
  },
});