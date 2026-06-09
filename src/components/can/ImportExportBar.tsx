import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {GlowButton} from '../ui/GlowButton';
import {spacing} from '../../theme/spacing';

interface ImportExportBarProps {
  onImport: () => void;
  onExportCustom: () => void;
  onExportFull: () => void;
  loading?: boolean;
}

export function ImportExportBar({
  onImport,
  onExportCustom,
  onExportFull,
  loading = false,
}: ImportExportBarProps) {
  return (
    <View style={styles.container}>
      <GlowButton
        title="IMPORT CUSTOM MESSAGES"
        onPress={onImport}
        loading={loading}
      />
      <GlowButton
        title="EXPORT CURRENT CUSTOM SET"
        onPress={onExportCustom}
        disabled={loading}
      />
      <GlowButton
        title="EXPORT FULL REGISTRY"
        onPress={onExportFull}
        disabled={loading}
      />
      {loading ? <ActivityIndicator style={styles.spinner} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  spinner: {
    marginTop: spacing.sm,
  },
});