/* eslint-env jest */
import 'react-native-gesture-handler/jestSetup';

jest.mock('react-native-reanimated', () => {
  const {View, Text} = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      Text,
      createAnimatedComponent: Component => Component,
    },
    View,
    Text,
    useSharedValue: init => ({value: init}),
    useAnimatedStyle: updater => updater(),
    useAnimatedProps: updater => updater(),
    withSpring: value => value,
    withTiming: value => value,
    withRepeat: value => value,
    Easing: {
      inOut: () => undefined,
      ease: undefined,
    },
  };
});

jest.mock('react-native-udp', () => ({
  __esModule: true,
  default: {
    createSocket: () => ({
      on: jest.fn(),
      bind: jest.fn(),
      send: jest.fn(),
      close: jest.fn(),
    }),
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));