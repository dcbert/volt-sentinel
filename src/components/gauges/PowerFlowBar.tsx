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
  maxKw?: number;   // discharge limit (positive)
  minKw?: number;   // regen limit (can be positive or negative, we take abs)
}

export function PowerFlowBar({ powerKw, maxKw = 120, minKw = 120 }: PowerFlowBarProps) {
  const { accent } = useTheme();

  const fill = useSharedValue(0);
  const isRegenSv = useSharedValue(powerKw < 0);

  // Drive animation from props (reliable)
  useEffect(() => {
    const isReg = powerKw < 0;
    isRegenSv.value = isReg;

    const denom = isReg ? Math.abs(minKw) : maxKw;
    const safeDenom = Math.max(denom, 0.1); // avoid div by zero
    const target = Math.min(Math.abs(powerKw) / safeDenom, 1);

    fill.value = withSpring(target, {
      damping: 22,
      stiffness: 110,
      mass: 0.9,
      restSpeedThreshold: 0.005,
      restDisplacementThreshold: 0.005,
    });
  }, [powerKw, maxKw, minKw]);

  const regenStyle = useAnimatedStyle(() => ({
    width: isRegenSv.value ? `${fill.value * 100}%` : '0%',
  }));

  const accelStyle = useAnimatedStyle(() => ({
    width: !isRegenSv.value ? `${fill.value * 100}%` : '0%',
  }));

  const isRegen = powerKw < 0;
  const displayValue = Math.abs(powerKw);
  const valueColor = isRegen ? palette.regen : palette.accel;

  return (
    <LiquidGlassView style={styles.glass} tintColor="#0A0E17">
      <View style={styles.wrapper}>
        <View style={styles.labels}>
          <Text style={[styles.label, { color: palette.regen }]}>
            REGEN {Math.round(Math.abs(minKw))} kW
          </Text>
          <View style={styles.valueContainer}>
            <Text style={[styles.powerValue, { color: valueColor }]}>
              {displayValue.toFixed(1)}
            </Text>
            <Text style={styles.powerUnit}>kW</Text>
          </View>
          <Text style={[styles.label, { color: palette.accel }]}>
            ACCEL {Math.round(maxKw)} kW
          </Text>
        </View>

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
  },
  half: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  regenFill: {
    height: '98%',
    backgroundColor: palette.regen,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    alignSelf: 'flex-end',
  },
  accelFill: {
    height: '98%',
    backgroundColor: palette.accel,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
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