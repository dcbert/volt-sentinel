import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

interface GlowButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function GlowButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
}: GlowButtonProps) {
  const { accent } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 20, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 20, stiffness: 300 });
  };

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={style}>
      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor: accent.muted,
            borderColor: accent.primary,
            shadowColor: accent.primary,
          },
          isDisabled && styles.disabled,
          animatedStyle,
        ]}>
        {loading ? (
          <ActivityIndicator color={accent.primary} />
        ) : (
          <Text style={[styles.label, { color: accent.primary }]}>{title}</Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: spacing.buttonRadius,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 8,
  },
  label: {
    ...typography.subtitle,
    fontSize: 15,
    letterSpacing: 3.2,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.4,
  },
});