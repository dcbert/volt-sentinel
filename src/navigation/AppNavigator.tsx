import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TabBar, type TabId } from '../components/navigation/TabBar';
import { ConnectionScreen } from '../screens/ConnectionScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { EnergyScreen } from '../screens/EnergyScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { VehicleStatusScreen } from '../screens/VehicleStatusScreen';
import { useVehicleStore } from '../store/useVehicleStore';


export function AppNavigator() {
  const [activeTab, setActiveTab] = useState<TabId>('connect');
  const status = useVehicleStore(state => state.connectionStatus);

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {activeTab === 'connect' && status !== 'connected' && (
          <ConnectionScreen onConnected={() => setActiveTab('dashboard')} />
        )}
        {activeTab === 'dashboard' && <DashboardScreen />}
        {activeTab === 'energy' && <EnergyScreen />}
        {activeTab === 'vehicle' && <VehicleStatusScreen />}
        {activeTab === 'settings' && <SettingsScreen />}
      </View>
      <TabBar activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});