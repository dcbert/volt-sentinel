import {LiquidGlassView} from '@callstack/liquid-glass';
import React, {useMemo, useState} from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {getAllAvailableSignalOptions} from '../../can/registry';
import type {SignalOption} from '../../can/registry';
import {useSettingsStore} from '../../store/useSettingsStore';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';
import {useTheme} from '../../theme/useTheme';

interface SignalPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (option: SignalOption) => void;
}

export function SignalPickerModal({
  visible,
  onClose,
  onSelect,
}: SignalPickerModalProps) {
  const [query, setQuery] = useState('');
  const {accent} = useTheme();
  const customCANVersion = useSettingsStore(state => state.customCANVersion);

  const options = useMemo(() => {
    void customCANVersion;
    const all = getAllAvailableSignalOptions();
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return all;
    }
    return all.filter(
      option =>
        option.key.toLowerCase().includes(normalized) ||
        option.label.toLowerCase().includes(normalized) ||
        option.messageName?.toLowerCase().includes(normalized),
    );
  }, [query, customCANVersion]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <LiquidGlassView style={styles.sheet} effect="regular" tintColor="#0A0E17">
          <View style={styles.header}>
            <Text style={styles.title}>Add Custom Signal Card</Text>
            <Pressable onPress={onClose}>
              <Text style={[styles.close, {color: accent.primary}]}>Close</Text>
            </Pressable>
          </View>

          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="Search signals..."
            placeholderTextColor={palette.textMuted}
          />

          <FlatList
            data={options}
            keyExtractor={item => item.key}
            style={styles.list}
            renderItem={({item}) => (
              <Pressable
                style={styles.item}
                onPress={() => {
                  onSelect(item);
                  onClose();
                  setQuery('');
                }}>
                <Text style={styles.itemLabel}>{item.label}</Text>
                <Text style={styles.itemMeta}>
                  {item.source} · {item.key}
                  {item.unit ? ` · ${item.unit}` : ''}
                </Text>
              </Pressable>
            )}
          />
        </LiquidGlassView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    maxHeight: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  close: {
    ...typography.caption,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: palette.textPrimary,
    backgroundColor: 'rgba(0,0,0,0.3)',
    fontSize: 16,
  },
  list: {
    maxHeight: 420,
  },
  item: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  itemLabel: {
    ...typography.body,
    color: palette.textPrimary,
    fontWeight: '600',
  },
  itemMeta: {
    ...typography.caption,
    color: palette.textMuted,
    marginTop: 4,
  },
});