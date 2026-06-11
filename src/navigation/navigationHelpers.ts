import type {NavigationProp, ParamListBase} from '@react-navigation/native';

export function openSignalBrowser(
  navigation: NavigationProp<ParamListBase>,
): void {
  navigation.navigate('Settings', {screen: 'SignalBrowser'});
}