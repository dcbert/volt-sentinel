import { LiquidGlassView } from '@callstack/liquid-glass';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useSettingsStore } from '../../store/useSettingsStore';
import { palette } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const DEFAULT_SIZE = 200;
const MAX_SPEED = 320;

interface SpeedometerProps {
  speedKph: number;
  speedMph: number;
  size?: number;
  glassPadding?: number;
}

export function Speedometer({
  speedKph,
  speedMph,
  size = DEFAULT_SIZE,
  glassPadding,
}: SpeedometerProps) {
  const { accent } = useTheme();
  const units = useSettingsStore(state => state.units);
  const scale = size / DEFAULT_SIZE;
  const stroke = Math.max(6, Math.round(12 * scale));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const padding = glassPadding ?? Math.round(30 * scale);

  const progress = useSharedValue(0);
  const displaySpeed = units === 'metric' ? speedKph : speedMph;
  const primaryUnit = units === 'metric' ? 'km/h' : 'mph';

  // Arc animation (buttery)
  useEffect(() => {
    cancelAnimation(progress);
    progress.value = withSpring(displaySpeed / MAX_SPEED, {
      damping: 16,
      stiffness: 140,
    });
  }, [displaySpeed, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <LiquidGlassView
      style={[
        styles.glass,
        {
          width: size + padding * 2,
          height: size + padding * 2,
          padding,
        },
      ]}
      effect="regular"
      tintColor="#0A0E17">
      <View style={[styles.container, {width: size, height: size}]}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={accent.primary} />
              <Stop offset="100%" stopColor={accent.glow} stopOpacity={0.6} />
            </LinearGradient>
          </Defs>

          {/* Background Track */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={circumference}
          />

          {/* Progress Arc */}
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#grad)"
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={circumference}
            animatedProps={animatedProps}
            strokeLinecap="round"
          />
        </Svg>

        {/* Center Content */}
        <View style={styles.center}>
          <Text style={[styles.speed, {fontSize: Math.round(68 * scale)}]}>
            {Math.round(displaySpeed)}
          </Text>
          <Text
            style={[
              styles.unit,
              {color: accent.primary, fontSize: Math.round(16 * scale)},
            ]}>
            {primaryUnit}
          </Text>
        </View>
      </View>
    </LiquidGlassView>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderRadius: 999,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
  },
  speed: {
    ...typography.hero,
    color: palette.textPrimary,
    fontWeight: '700',
    includeFontPadding: false,
  },
  unit: {
    ...typography.label,
    marginTop: -4,
  },
  secondary: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 8,
    fontSize: 13,
  },
});