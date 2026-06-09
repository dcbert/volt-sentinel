import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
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
  const animatedValue = useSharedValue(0);
  const isNumber = typeof value === 'number';

  useEffect(() => {
    if (isNumber) {
      animatedValue.value = withSpring(value);
    }
  }, [animatedValue, isNumber, value]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: isNumber ? 1 : 1,
  }));

  const displayValue =
    value === undefined
      ? '—'
      : isNumber
        ? value.toFixed(precision)
        : String(value);

  return (
    <View>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Animated.Text style={[styles.bigValue, animatedStyle]}>
        {displayValue}
      </Animated.Text>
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