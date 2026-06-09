import {useContext} from 'react';
import {BottomTabBarHeightContext} from 'react-native-bottom-tabs';
import {spacing} from '../theme/spacing';

/** Fallback until native tab bar reports its measured height. */
const TAB_BAR_FALLBACK_HEIGHT = 88;

/**
 * Bottom padding for scrollable tab screens so content clears the floating tab bar.
 */
export function useScrollBottomInset(extra = spacing.lg): number {
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const measured =
    typeof tabBarHeight === 'number' && tabBarHeight > 0
      ? tabBarHeight
      : TAB_BAR_FALLBACK_HEIGHT;

  return measured + extra;
}