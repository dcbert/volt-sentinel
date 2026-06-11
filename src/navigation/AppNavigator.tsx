import { createNativeBottomTabNavigator } from '@bottom-tabs/react-navigation';
import React from 'react';
import { ConnectionScreen } from '../screens/ConnectionScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ChartsScreen } from '../screens/ChartsScreen';
import { EnergyScreen } from '../screens/EnergyScreen';
import { SettingsNavigator } from './SettingsNavigator';
import { VehicleStatusScreen } from '../screens/VehicleStatusScreen';
import { useVehicleStore } from '../store/useVehicleStore';
import { useTheme } from '../theme/useTheme';
const Tab = createNativeBottomTabNavigator();

export function AppNavigator() {
  const status = useVehicleStore((state) => state.connectionStatus);
  const { accent } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: accent.primary,
      }}
    >
      {/* Connect tab only visible when not connected */}
      {status !== 'connected' && (
        <Tab.Screen
          name="Connect"
          component={ConnectionScreen}
          options={{
            title: 'Connect',
            tabBarIcon: () => ({ sfSymbol: 'link.circle.fill' }),
          }}
        />
      )}

      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Drive',
          tabBarIcon: ({ focused }) => ({
            sfSymbol: focused ? 'car.fill' : 'car',
          }),
        }}
      />

      <Tab.Screen
        name="Energy"
        component={EnergyScreen}
        options={{
          title: 'Energy',
          tabBarIcon: ({ focused }) => ({
            sfSymbol: focused ? 'bolt.fill' : 'bolt',
          }),
        }}
      />

      <Tab.Screen
        name="Charts"
        component={ChartsScreen}
        options={{
          title: 'Charts',
          tabBarIcon: ({ focused }) => ({
            sfSymbol: focused ? 'chart.line.uptrend.xyaxis' : 'chart.xyaxis.line',
          }),
        }}
      />

      <Tab.Screen
        name="Vehicle"
        component={VehicleStatusScreen}
        options={{
          title: 'Status',
          tabBarIcon: ({ focused }) => ({
            sfSymbol: focused ? 'car.side.fill' : 'car.side',
          }),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => ({
            sfSymbol: focused ? 'gearshape.fill' : 'gearshape',
          }),
        }}
      />
    </Tab.Navigator>
  );
}