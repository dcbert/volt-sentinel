import React from 'react';
import {ScrollView, StyleSheet, type ScrollViewProps} from 'react-native';
import {useScrollBottomInset} from '../../hooks/useScrollBottomInset';

interface ScreenScrollViewProps extends ScrollViewProps {
  bottomInsetExtra?: number;
}

export function ScreenScrollView({
  contentContainerStyle,
  bottomInsetExtra,
  style,
  ...props
}: ScreenScrollViewProps) {
  const bottomInset = useScrollBottomInset(bottomInsetExtra);

  return (
    <ScrollView
      {...props}
      style={[styles.scroll, style]}
      contentContainerStyle={[
        styles.content,
        {paddingBottom: bottomInset},
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
});