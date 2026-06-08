import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';
import { useVehicleStore } from '../../store/useVehicleStore';

export type TabId =
  | 'connect'
  | 'dashboard'
  | 'energy'
  | 'vehicle'
  | 'settings';

interface TabBarProps {
  activeTab: TabId;
  onTabPress: (tab: TabId) => void;
}

const TABS: {id: TabId; label: string}[] = [
  {id: 'connect', label: 'Connect'},
  {id: 'dashboard', label: 'Drive'},
  {id: 'energy', label: 'Energy'},
  {id: 'vehicle', label: 'Status'},
  {id: 'settings', label: 'Settings'},
];

export function TabBar({activeTab, onTabPress}: TabBarProps) {
  const {accent} = useTheme();
  const status = useVehicleStore(state => state.connectionStatus);

  return (
    <View style={styles.container}>
      {TABS.filter(tab => tab.id !== 'connect' || status !== 'connected').map(tab => {
        const active = tab.id === activeTab;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onTabPress(tab.id)}
            style={styles.tab}>
            <View
              style={[
                styles.indicator,
                active && {backgroundColor: accent.primary},
              ]}
            />
            <Text
              style={[
                styles.label,
                {color: active ? accent.primary : palette.textMuted},
              ]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'rgba(10, 15, 22, 0.92)',
    borderTopWidth: 1,
    borderTopColor: palette.glassBorder,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
  },
  indicator: {
    width: 24,
    height: 3,
    borderRadius: 999,
    backgroundColor: 'transparent',
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
});