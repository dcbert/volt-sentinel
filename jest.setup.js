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

jest.mock('react-native-document-picker', () => ({
  __esModule: true,
  default: {
    types: {json: 'json', plainText: 'plainText'},
    pickSingle: jest.fn(),
    isCancel: jest.fn(() => false),
  },
}));

jest.mock('react-native-fs', () => ({
  __esModule: true,
  default: {
    CachesDirectoryPath: '/tmp',
    DocumentDirectoryPath: '/documents',
    readFile: jest.fn(() => Promise.resolve('{}')),
    writeFile: jest.fn(() => Promise.resolve()),
    appendFile: jest.fn(() => Promise.resolve()),
    mkdir: jest.fn(() => Promise.resolve()),
    exists: jest.fn(() => Promise.resolve(false)),
    readDir: jest.fn(() => Promise.resolve([])),
    stat: jest.fn(() => Promise.resolve({size: 0})),
    unlink: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('@sayem314/react-native-keep-awake', () => ({
  activateKeepAwake: jest.fn(),
  deactivateKeepAwake: jest.fn(),
}));

jest.mock('react-native-sound-player', () => ({
  __esModule: true,
  default: {
    playSoundFile: jest.fn(),
  },
}));

jest.mock('react-native-bottom-tabs', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({children}) => children,
    BottomTabBarHeightContext: React.createContext(88),
    useBottomTabBarHeight: jest.fn(() => 88),
  };
});