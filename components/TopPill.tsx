import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glass } from './Glass';
import { Icon } from './Icon';
import { colors, fonts, radii } from '../theme';
import type { NoteFilter } from '../types';

const FILTERS: { key: NoteFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'story', label: 'Stories' },
  { key: 'ambient', label: 'Ambient' },
];

interface TopPillProps {
  neighborhood: string;
  count: number;
  filter: NoteFilter;
  onChangeFilter: (filter: NoteFilter) => void;
  onOpenWalks: () => void;
  onOpenPassport: () => void;
}

export function TopPill({
  neighborhood,
  count,
  filter,
  onChangeFilter,
  onOpenWalks,
  onOpenPassport,
}: TopPillProps) {
  return (
    <Glass radius={radii.xl} padded style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.left}>
          <View style={styles.locationRow}>
            <Icon name="location" size={13} color={colors.cyan} />
            <Text style={styles.neighborhood} numberOfLines={1}>
              {neighborhood}
            </Text>
          </View>
          <Text style={styles.count}>
            {count} {count === 1 ? 'story' : 'stories'} nearby
          </Text>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={onOpenWalks} style={styles.iconButton} accessibilityLabel="Audio walks">
            <Icon name="compass" size={18} color={colors.text} />
          </Pressable>
          <Pressable onPress={onOpenPassport} style={styles.iconButton} accessibilityLabel="Sound passport">
            <Icon name="passport" size={18} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((item) => {
          const active = item.key === filter;
          return (
            <Pressable
              key={item.key}
              onPress={() => onChangeFilter(item.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  left: { flex: 1, paddingRight: 12 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  neighborhood: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 15,
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  count: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12,
    marginTop: 3,
    marginLeft: 19,
  },
  actions: { flexDirection: 'row', gap: 8 },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  filters: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  chipActive: { backgroundColor: 'rgba(56,189,248,0.18)', borderColor: 'rgba(56,189,248,0.55)' },
  chipText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  chipTextActive: { color: colors.text },
});
