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

const SIZE = 200;
const STROKE = 12;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const MAX_SPEED = 320;

interface SpeedometerProps {
  speedKph: number;
  speedMph: number;
}

export function Speedometer({ speedKph, speedMph }: SpeedometerProps) {
  const { accent } = useTheme();
  const units = useSettingsStore(state => state.units);

  const progress = useSharedValue(0);
  const displaySpeed = units === 'metric' ? speedKph : speedMph;
  const secondarySpeed = units === 'metric' ? speedMph : speedKph;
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
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <LiquidGlassView style={styles.glass} mode="regular" tintColor="#0A0E17">
      <View style={styles.container}>
        <Svg width={SIZE} height={SIZE}>
          <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={accent.primary} />
              <Stop offset="100%" stopColor={accent.glow} stopOpacity={0.6} />
            </LinearGradient>
          </Defs>

          {/* Background Track */}
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
          />

          {/* Progress Arc */}
          <AnimatedCircle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="url(#grad)"
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedProps}
            strokeLinecap="round"
          />
        </Svg>

        {/* Center Content */}
        <View style={styles.center}>
          <Text style={styles.speed}>{Math.round(displaySpeed)}</Text>
          <Text style={[styles.unit, { color: accent.primary }]}>{primaryUnit}</Text>
        </View>
      </View>
    </LiquidGlassView>
  );
}

const styles = StyleSheet.create({
  glass: {
    width: SIZE + 60,
    height: SIZE + 60,
    borderRadius: 999,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  container: {
    width: SIZE,
    height: SIZE,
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
    fontSize: 68,
    fontWeight: '700',
    includeFontPadding: false,
  },
  unit: {
    ...typography.label,
    fontSize: 16,
    marginTop: -4,
  },
  secondary: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 8,
    fontSize: 13,
  },
});