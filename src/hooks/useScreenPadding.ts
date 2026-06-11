import {useContext} from 'react';
import {type ViewStyle} from 'react-native';
import {BottomTabBarHeightContext} from 'react-native-bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {spacing} from '../theme/spacing';

/** Fallback until native tab bar reports its measured height. */
const TAB_BAR_FALLBACK_HEIGHT = 112;

export function useScreenPadding(bottomExtra = spacing.xl) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const tabBar =
    typeof tabBarHeight === 'number' && tabBarHeight > 0
      ? tabBarHeight
      : TAB_BAR_FALLBACK_HEIGHT;

  const scrollBottomInset = tabBar + insets.bottom + bottomExtra;
  const topInset = Math.max(insets.top, 10);

  const containerStyle: ViewStyle = {
    flex: 1,
    paddingTop: topInset + spacing.sm,
    paddingLeft: insets.left + spacing.screenPadding,
    paddingRight: insets.right + spacing.screenPadding,
  };

  return {
    insets,
    tabBar,
    scrollBottomInset,
    topInset,
    containerStyle,
  };
}