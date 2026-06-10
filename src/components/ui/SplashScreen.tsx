import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {ACCENT_COLORS, palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {BoltIcon} from './BoltIcon';
import {GridBackground} from './GridBackground';

interface SplashScreenProps {
  exiting?: boolean;
}

export function SplashScreen({exiting = false}: SplashScreenProps) {
  const accent = ACCENT_COLORS.cyan;
  const opacity = useSharedValue(0);
  const contentScale = useSharedValue(0.92);
  const ringPulse = useSharedValue(0.35);
  const ringScale = useSharedValue(0.9);
  const glowOpacity = useSharedValue(0.2);
  const scanOpacity = useSharedValue(0.04);

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
    contentScale.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
    ringPulse.value = withRepeat(
      withSequence(
        withTiming(1, {duration: 1400, easing: Easing.inOut(Easing.ease)}),
        withTiming(0.35, {duration: 1400, easing: Easing.inOut(Easing.ease)}),
      ),
      -1,
      false,
    );
    ringScale.value = withRepeat(
      withSequence(
        withTiming(1.08, {duration: 1400, easing: Easing.inOut(Easing.ease)}),
        withTiming(0.9, {duration: 1400, easing: Easing.inOut(Easing.ease)}),
      ),
      -1,
      false,
    );
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.55, {duration: 1400, easing: Easing.inOut(Easing.ease)}),
        withTiming(0.15, {duration: 1400, easing: Easing.inOut(Easing.ease)}),
      ),
      -1,
      false,
    );
    scanOpacity.value = withDelay(
      400,
      withRepeat(
        withSequence(
          withTiming(0.12, {duration: 2200, easing: Easing.inOut(Easing.ease)}),
          withTiming(0.04, {duration: 2200, easing: Easing.inOut(Easing.ease)}),
        ),
        -1,
        false,
      ),
    );
  }, [contentScale, glowOpacity, opacity, ringPulse, ringScale, scanOpacity]);

  useEffect(() => {
    if (exiting) {
      opacity.value = withTiming(0, {
        duration: 320,
        easing: Easing.in(Easing.cubic),
      });
      contentScale.value = withTiming(1.03, {
        duration: 320,
        easing: Easing.in(Easing.cubic),
      });
    }
  }, [contentScale, exiting, opacity]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{scale: contentScale.value}],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringPulse.value,
    transform: [{scale: ringScale.value}],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{scale: 0.85 + ringPulse.value * 0.2}],
  }));

  const scanStyle = useAnimatedStyle(() => ({
    opacity: scanOpacity.value,
  }));

  return (
    <Animated.View
      pointerEvents={exiting ? 'none' : 'auto'}
      style={[styles.root, containerStyle]}>
      <GridBackground />
      <Animated.View style={[styles.scanLine, scanStyle]} />
      <Animated.View style={[styles.content, contentStyle]}>
        <View style={styles.logoStack}>
          <Animated.View
            style={[
              styles.glowOrb,
              glowStyle,
              {backgroundColor: accent.primary, shadowColor: accent.primary},
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              ringStyle,
              {borderColor: accent.primary, shadowColor: accent.primary},
            ]}
          />
          <View style={styles.iconWrap}>
            <BoltIcon size={72} gradientId="splashBoltGradient" />
          </View>
        </View>

        <Text style={styles.brand}>VoltSentinel</Text>
        <Text style={styles.subtitle}>Tesla CAN Monitor</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  scanLine: {
    position: 'absolute',
    top: '38%',
    left: spacing.screenPadding,
    right: spacing.screenPadding,
    height: 1,
    backgroundColor: palette.gridLine,
  },
  content: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoStack: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  glowOrb: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.9,
    shadowRadius: 32,
  },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.75,
    shadowRadius: 24,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    ...typography.title,
    color: palette.textPrimary,
    fontSize: 34,
    letterSpacing: 1,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.subtitle,
    color: palette.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});