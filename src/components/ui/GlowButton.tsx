import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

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
  const {accent} = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({pressed}) => [
        styles.button,
        {
          backgroundColor: accent.muted,
          borderColor: accent.primary,
          shadowColor: accent.primary,
          opacity: pressed ? 0.85 : 1,
        },
        (disabled || loading) && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={accent.primary} />
      ) : (
        <Text style={[styles.label, {color: accent.primary}]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: spacing.buttonRadius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 6,
  },
  label: {
    ...typography.subtitle,
    fontSize: 14,
    letterSpacing: 2.8,
  },
  disabled: {
    opacity: 0.45,
  },
});