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

interface PowerFlowBarProps {
  powerKw: number;
  maxKw?: number;
}

export function PowerFlowBar({powerKw, maxKw = 120}: PowerFlowBarProps) {
  const fill = useSharedValue(0);

  useEffect(() => {
    const normalized = Math.min(Math.abs(powerKw) / maxKw, 1);
    fill.value = withSpring(normalized, {damping: 16, stiffness: 140});
  }, [powerKw, fill, maxKw]);

  const regenStyle = useAnimatedStyle(() => ({
    width: powerKw < 0 ? `${fill.value * 50}%` : '0%',
  }));

  const accelStyle = useAnimatedStyle(() => ({
    width: powerKw > 0 ? `${fill.value * 50}%` : '0%',
  }));

  return (
    <View style={styles.wrapper}>
      <View style={styles.labels}>
        <Text style={[styles.label, {color: palette.regen}]}>REGEN</Text>
        <Text style={styles.value}>{powerKw.toFixed(1)} kW</Text>
        <Text style={[styles.label, {color: palette.accel}]}>ACCEL</Text>
      </View>
      <View style={styles.track}>
        <View style={styles.halfLeft}>
          <Animated.View
            style={[styles.regenFill, regenStyle]}
          />
        </View>
        <View style={styles.centerLine} />
        <View style={styles.halfRight}>
          <Animated.View
            style={[styles.accelFill, accelStyle]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...typography.label,
    fontSize: 10,
  },
  value: {
    ...typography.caption,
    color: palette.textSecondary,
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  halfLeft: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  halfRight: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  centerLine: {
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  regenFill: {
    height: '100%',
    backgroundColor: palette.regen,
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
  },
  accelFill: {
    height: '100%',
    backgroundColor: palette.accel,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
  },
});