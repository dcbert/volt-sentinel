import { LiquidGlassView } from '@callstack/liquid-glass';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { palette } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

interface PowerFlowBarProps {
  powerKw: number;
  maxKw?: number;
}

export function PowerFlowBar({ powerKw, maxKw = 120 }: PowerFlowBarProps) {
  const { accent } = useTheme();
  const fill = useSharedValue(0);

  const isRegen = powerKw < 0;
  const normalized = Math.min(Math.abs(powerKw) / maxKw, 1);
  const displayValue = Math.abs(powerKw);

  useEffect(() => {
    fill.value = withSpring(normalized, {
      damping: 16,
      stiffness: 160,
    });
  }, [normalized]);

  const regenStyle = useAnimatedStyle(() => ({
    width: isRegen ? `${fill.value * 48}%` : '0%',
  }));

  const accelStyle = useAnimatedStyle(() => ({
    width: !isRegen ? `${fill.value * 48}%` : '0%',
  }));

  // Dynamic color for the center value
  const valueColor = isRegen ? palette.regen : palette.accel;

  return (
    <LiquidGlassView style={styles.glass} tintColor="#0A0E17">
      <View style={styles.wrapper}>
        {/* Top Labels */}
        <View style={styles.labels}>
          <Text style={[styles.label, { color: palette.regen }]}>REGEN</Text>
          <View style={styles.valueContainer}>
          <Text style={[styles.powerValue, { color: valueColor }]}>
            {displayValue.toFixed(1)}
          </Text>
          <Text style={styles.powerUnit}>kW</Text>
        </View>
          <Text style={[styles.label, { color: palette.accel }]}>ACCEL</Text>
        </View>

        {/* Power Bar */}
        <View style={styles.track}>
          <View style={styles.half}>
            <Animated.View style={[styles.regenFill, regenStyle]} />
          </View>


          <View style={styles.half}>
            <Animated.View style={[styles.accelFill, accelStyle]} />
          </View>
        </View>

      </View>
    </LiquidGlassView>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderRadius: 20,
    padding: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md + 2,
  },
  wrapper: {
    gap: spacing.sm,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  label: {
    ...typography.label,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  track: {
    height: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    overflow: 'hidden',
    alignItems: 'center',
  },
  half: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  centerLine: {
    width: 2.5,
    height: '65%',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  regenFill: {
    height: '100%',
    backgroundColor: palette.regen,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    alignSelf: 'flex-end',
  },
  accelFill: {
    height: '100%',
    backgroundColor: palette.accel,
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
  },
  valueContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  powerValue: {
    fontSize: 18,
    fontWeight: '700',
    includeFontPadding: false,
  },
  powerUnit: {
    ...typography.label,
    fontSize: 13,
    marginLeft: 4,
    color: palette.textMuted,
    fontWeight: '500',
  },
});