import {useScreenPadding} from './useScreenPadding';
import {spacing} from '../theme/spacing';

/**
 * Bottom padding for scrollable tab screens so content clears the floating tab bar.
 */
export function useScrollBottomInset(extra = spacing.xl): number {
  const {scrollBottomInset} = useScreenPadding(extra);
  return scrollBottomInset;
}