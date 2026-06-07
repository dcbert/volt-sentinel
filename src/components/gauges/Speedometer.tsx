import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, {Circle, Defs, LinearGradient, Stop} from 'react-native-svg';
import {useSettingsStore} from '../../store/useSettingsStore';
import {palette} from '../../theme/colors';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 260;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const MAX_SPEED = 220;

interface SpeedometerProps {
  speedKph: number;
  speedMph: number;
}

export function Speedometer({speedKph, speedMph}: SpeedometerProps) {
  const {accent} = useTheme();
  const units = useSettingsStore(state => state.units);
  const progress = useSharedValue(0);

  const displaySpeed = units === 'metric' ? speedKph : speedMph;
  const secondarySpeed = units === 'metric' ? speedMph : speedKph;
  const primaryUnit = units === 'metric' ? 'km/h' : 'mph';
  const secondaryUnit = units === 'metric' ? 'mph' : 'km/h';

  useEffect(() => {
    progress.value = withSpring(
      Math.min(Math.max(displaySpeed / MAX_SPEED, 0), 1),
      {damping: 18, stiffness: 120},
    );
  }, [displaySpeed, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value * 0.72),
  }));

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE}>
        <Defs>
          <LinearGradient id="speedGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={accent.primary} stopOpacity="1" />
            <Stop offset="100%" stopColor={accent.glow} stopOpacity="0.4" />
          </LinearGradient>
        </Defs>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${CIRCUMFERENCE * 0.72} ${CIRCUMFERENCE}`}
          strokeLinecap="round"
          rotation={144}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke="url(#speedGradient)"
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${CIRCUMFERENCE * 0.72} ${CIRCUMFERENCE}`}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation={144}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.speed}>{Math.round(displaySpeed)}</Text>
        <Text style={[styles.unit, {color: accent.primary}]}>{primaryUnit}</Text>
        <Text style={styles.secondary}>
          {Math.round(secondarySpeed)} {secondaryUnit}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    alignSelf: 'center',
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
    includeFontPadding: false,
  },
  unit: {
    ...typography.label,
    marginTop: 4,
  },
  secondary: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 8,
  },
});