import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import {CustomCANScreen} from '../screens/CustomCANScreen';
import {SettingsScreen} from '../screens/SettingsScreen';
import {SignalBrowserScreen} from '../screens/SignalBrowserScreen';
import {palette} from '../theme/colors';

export type SettingsStackParamList = {
  SettingsMain: undefined;
  CustomCAN: undefined;
  SignalBrowser: undefined;
};

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: {backgroundColor: palette.background},
      }}>
      <Stack.Screen name="SettingsMain" component={SettingsScreen} />
      <Stack.Screen name="CustomCAN" component={CustomCANScreen} />
      <Stack.Screen name="SignalBrowser" component={SignalBrowserScreen} />
    </Stack.Navigator>
  );
}