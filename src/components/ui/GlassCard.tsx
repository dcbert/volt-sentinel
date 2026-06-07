import React, {PropsWithChildren} from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {useTheme} from '../../theme/useTheme';

interface GlassCardProps extends PropsWithChildren {
  style?: ViewStyle;
  glow?: boolean;
}

export function GlassCard({children, style, glow = false}: GlassCardProps) {
  const {accent} = useTheme();

  return (
    <View
      style={[
        styles.card,
        glow && {
          borderColor: accent.muted,
          shadowColor: accent.primary,
        },
        style,
      ]}>
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.glass,
    borderRadius: spacing.cardRadius,
    borderWidth: 1,
    borderColor: palette.glassBorder,
    overflow: 'hidden',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 4,
  },
  inner: {
    padding: spacing.lg,
  },
});