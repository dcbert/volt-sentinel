import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {spacing} from '../../theme/spacing';
import {palette} from '../../theme/colors';
import {GridBackground} from './GridBackground';

interface ScreenFrameProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Reserve space at the bottom for fixed (non-scrolling) layouts, e.g. landscape dashboard. */
  bottomInset?: number;
}

export function ScreenFrame({
  children,
  style,
  contentStyle,
  bottomInset,
}: ScreenFrameProps) {
  return (
    <View style={[styles.root, style]}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View
          style={[
            styles.content,
            bottomInset != null && {paddingBottom: bottomInset},
            contentStyle,
          ]}>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screenPadding,
  },
});