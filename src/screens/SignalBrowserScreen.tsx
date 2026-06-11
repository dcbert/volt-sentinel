import {LiquidGlassView} from '@callstack/liquid-glass';
import {useNavigation} from '@react-navigation/native';
import React, {useCallback, useMemo, useState} from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {SignalBrowserRow} from '../components/can/SignalBrowserRow';
import {GridBackground} from '../components/ui/GridBackground';
import {getAllAvailableSignalOptions} from '../can/registry';
import {useDebouncedValue} from '../hooks/useDebouncedValue';
import {useSettingsStore} from '../store/useSettingsStore';
import {useVehicleStore} from '../store/useVehicleStore';
import {palette} from '../theme/colors';
import {spacing} from '../theme/spacing';
import {typography} from '../theme/typography';
import {useTheme} from '../theme/useTheme';
import {
  filterSignalOptions,
  getActiveCustomSignalKeys,
  type SignalActivityFilter,
  type SignalAddedFilter,
  type SignalSourceFilter,
} from '../utils/signalSearch';

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const {accent} = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        active && {
          backgroundColor: accent.muted,
          borderColor: accent.primary,
        },
      ]}>
      <Text style={[styles.chipLabel, active && {color: accent.primary}]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SignalBrowserScreen() {
  const navigation = useNavigation();
  const {accent} = useTheme();
  const customMessages = useSettingsStore(state => state.customCANMessages);
  const monitoredSignalKeys = useSettingsStore(state => state.monitoredSignalKeys);
  const toggleMonitoredSignal = useSettingsStore(
    state => state.toggleMonitoredSignal,
  );
  const clearMonitoredSignals = useSettingsStore(
    state => state.clearMonitoredSignals,
  );

  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SignalSourceFilter>('custom');
  const [addedFilter, setAddedFilter] = useState<SignalAddedFilter>('all');
  const [activityFilter, setActivityFilter] =
    useState<SignalActivityFilter>('all');
  const debouncedQuery = useDebouncedValue(query, 250);
  const liveCustomSignals = useVehicleStore(state => state.customSignals);

  const monitoredSet = useMemo(
    () => new Set(monitoredSignalKeys),
    [monitoredSignalKeys],
  );

  const activeCustomKeys = useMemo(
    () => getActiveCustomSignalKeys(liveCustomSignals),
    [liveCustomSignals],
  );

  const allOptions = useMemo(() => getAllAvailableSignalOptions(), [customMessages]);

  const filteredOptions = useMemo(
    () =>
      filterSignalOptions(
        allOptions,
        debouncedQuery,
        sourceFilter,
        addedFilter,
        monitoredSet,
        activityFilter,
        activeCustomKeys,
      ),
    [
      allOptions,
      debouncedQuery,
      sourceFilter,
      addedFilter,
      monitoredSet,
      activityFilter,
      activeCustomKeys,
    ],
  );

  const totalCustomSignals = useMemo(
    () => allOptions.filter(option => option.source === 'custom').length,
    [allOptions],
  );

  const emptyListMessage = useMemo(() => {
    if (activityFilter === 'active') {
      return 'No live custom signals yet. Connect to the vehicle and wait for matching CAN frames to appear here.';
    }
    if (activityFilter === 'inactive') {
      return 'Every imported custom signal has been seen on the bus this session.';
    }
    return 'No signals match your search. Try a different filter or query.';
  }, [activityFilter]);

  const handleToggle = useCallback(
    (key: string) => {
      toggleMonitoredSignal(key);
    },
    [toggleMonitoredSignal],
  );

  const renderItem = useCallback(
    ({item}: {item: (typeof filteredOptions)[number]}) => (
      <SignalBrowserRow
        option={item}
        isMonitored={monitoredSet.has(item.key)}
        liveValue={liveCustomSignals[item.key]}
        onToggle={handleToggle}
      />
    ),
    [handleToggle, liveCustomSignals, monitoredSet],
  );

  return (
    <View style={styles.root}>
      <GridBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
              <Text style={[styles.back, {color: accent.primary}]}>Back</Text>
            </Pressable>
            <Text style={styles.title}>SIGNAL BROWSER</Text>
          </View>

          <Text style={styles.subtitle}>
            Search your imported pack and pin only the signals you want on the
            Status tab. {activeCustomKeys.size} live · {monitoredSignalKeys.length}{' '}
            pinned · {totalCustomSignals} available
          </Text>

          <TextInput
            style={styles.search}
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, message, or key..."
            placeholderTextColor={palette.textMuted}
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />

          <View style={styles.filterRow}>
            {(['all', 'custom', 'core'] as SignalSourceFilter[]).map(filter => (
              <FilterChip
                key={filter}
                label={filter}
                active={sourceFilter === filter}
                onPress={() => setSourceFilter(filter)}
              />
            ))}
          </View>

          <View style={styles.filterRow}>
            {(
              [
                ['all', 'All'],
                ['added', 'Pinned'],
                ['not-added', 'Unpinned'],
              ] as const
            ).map(([filter, label]) => (
              <FilterChip
                key={filter}
                label={label}
                active={addedFilter === filter}
                onPress={() => setAddedFilter(filter)}
              />
            ))}
          </View>

          <View style={styles.filterRow}>
            {(
              [
                ['all', 'All signals'],
                ['active', 'Live'],
                ['inactive', 'Not seen'],
              ] as const
            ).map(([filter, label]) => (
              <FilterChip
                key={filter}
                label={label}
                active={activityFilter === filter}
                onPress={() => setActivityFilter(filter)}
              />
            ))}
          </View>

          <LiquidGlassView style={styles.listCard} mode="regular" tintColor="#0A0E17">
            {customMessages.length === 0 && sourceFilter !== 'core' ? (
              <Text style={styles.emptyText}>
                No custom messages loaded. Import a pack in CAN Messages first,
                then return here to pin signals.
              </Text>
            ) : (
              <FlatList
                data={filteredOptions}
                keyExtractor={item => item.key}
                renderItem={renderItem}
                initialNumToRender={18}
                maxToRenderPerBatch={24}
                windowSize={8}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <Text style={styles.emptyText}>{emptyListMessage}</Text>
                }
              />
            )}
          </LiquidGlassView>

          {monitoredSignalKeys.length > 0 ? (
            <Pressable onPress={clearMonitoredSignals}>
              <Text style={styles.clearAll}>Clear all pinned signals</Text>
            </Pressable>
          ) : null}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: spacing.screenPadding,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  back: {
    ...typography.caption,
    fontWeight: '700',
  },
  title: {
    ...typography.subtitle,
    color: palette.textPrimary,
    fontSize: 22,
    fontWeight: '600',
    flex: 1,
  },
  subtitle: {
    ...typography.caption,
    color: palette.textMuted,
    lineHeight: 18,
  },
  search: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: palette.textPrimary,
    backgroundColor: 'rgba(0,0,0,0.3)',
    fontSize: 16,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  chipLabel: {
    ...typography.caption,
    color: palette.textSecondary,
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  listCard: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    minHeight: 240,
  },
  emptyText: {
    ...typography.body,
    color: palette.textSecondary,
    paddingVertical: spacing.lg,
  },
  clearAll: {
    ...typography.caption,
    color: '#FF6B6B',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});