import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { palette } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

interface BatteryRingProps {
  soc: number;
  size?: number;
  strokeWidth?: number;
}

export function BatteryRing({
  soc,
  size = 72,
  strokeWidth = 6,
}: BatteryRingProps) {
  const {accent} = useTheme();
  const stroke = strokeWidth;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(soc, 0), 100);
  const offset = circumference * (1 - clamped / 100);

  return (
    <View style={{width: size, height: size}}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={accent.primary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.value}>{clamped.toFixed(0)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.textPrimary,
  },
  unit: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: -2,
  },
});