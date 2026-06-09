import React from 'react';
import {ScrollView, type ScrollViewProps} from 'react-native';
import {useScrollBottomInset} from '../../hooks/useScrollBottomInset';

interface ScreenScrollViewProps extends ScrollViewProps {
  bottomInsetExtra?: number;
}

export function ScreenScrollView({
  contentContainerStyle,
  bottomInsetExtra,
  ...props
}: ScreenScrollViewProps) {
  const bottomInset = useScrollBottomInset(bottomInsetExtra);

  return (
    <ScrollView
      {...props}
      contentContainerStyle={[
        {paddingBottom: bottomInset},
        contentContainerStyle,
      ]}
    />
  );
}