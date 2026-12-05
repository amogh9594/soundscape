import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '../components/Glass';
import { Icon } from '../components/Icon';
import { useNotes } from '../contexts/NotesContext';
import { colors, fonts, radii } from '../theme';
import { formatDistance } from '../utils/geo';
import type { SoundNote } from '../types';

type Tab = 'pins' | 'echoes';

function StatCard({ label, value, unit, accent }: { label: string; value: string; unit?: string; accent: string }) {
  return (
    <Glass radius={radii.lg} padded style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statValueRow}>
        <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
    </Glass>
  );
}

export default function PassportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { notes } = useNotes();
  const [tab, setTab] = useState<Tab>('pins');

  const myPins = useMemo(() => notes.filter((n) => n.author === 'You'), [notes]);
  const echoes = useMemo(() => notes.filter((n) => n.author !== 'You'), [notes]);

  const list: SoundNote[] = tab === 'pins' ? myPins : echoes;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Back">
          <Icon name="chevron" size={18} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Sound Passport</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          <View>
            <Text style={styles.name}>Amogh</Text>
            <Text style={styles.handle}>Listening since Nov 2026 · Pune</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <StatCard label="Notes pinned" value={String(myPins.length)} accent={colors.cyan} />
          <StatCard label="Stories heard" value={String(echoes.length * 3)} accent={colors.violet} />
          <StatCard label="Distance walked" value="12.4" unit="km" accent={colors.cyan} />
          <StatCard label="Echoes collected" value={String(echoes.length)} accent={colors.violet} />
        </View>

        <View style={styles.tabRow}>
          <Pressable onPress={() => setTab('pins')} style={[styles.tab, tab === 'pins' && styles.tabActive]}>
            <Text style={[styles.tabText, tab === 'pins' && styles.tabTextActive]}>My Pins</Text>
          </Pressable>
          <Pressable onPress={() => setTab('echoes')} style={[styles.tab, tab === 'echoes' && styles.tabActive]}>
            <Text style={[styles.tabText, tab === 'echoes' && styles.tabTextActive]}>Collected Echoes</Text>
          </Pressable>
        </View>

        {list.length === 0 ? (
          <Text style={styles.empty}>
            {tab === 'pins'
              ? 'No pins yet. Tap the mic to leave your first sound on the map.'
              : 'Walk near a bloom and its story lands here.'}
          </Text>
        ) : (
          list.map((note) => (
            <Glass key={note.id} radius={radii.lg} padded style={styles.row}>
              <View style={styles.rowIcon}>
                <Icon name={note.category === 'ambient' ? 'wave' : 'pin'} size={15} color={colors.cyan} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {note.title}
                </Text>
                <Text style={styles.rowMeta}>
                  {note.author} · {note.duration}s · {note.mood.join(' ')}
                </Text>
              </View>
              <Text style={styles.rowDistance}>
                {formatDistance(
                  Math.sqrt(
                    ((note.lat - 18.5204) * 111320) ** 2 +
                      ((note.lng - 73.8567) * 111320 * Math.cos((18.5204 * Math.PI) / 180)) ** 2,
                  ),
                )}
              </Text>
            </Glass>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    transform: [{ rotate: '180deg' }],
  },
  headerTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15 },
  content: { paddingHorizontal: 16, paddingBottom: 40, gap: 14 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(56,189,248,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.cyan, fontFamily: fonts.bold, fontSize: 22 },
  name: { color: colors.text, fontFamily: fonts.semibold, fontSize: 18 },
  handle: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11.5, marginTop: 3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: { width: '47.5%', flexGrow: 1 },
  statLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase' },
  statValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginTop: 10 },
  statValue: { fontFamily: fonts.tabular, fontSize: 26 },
  statUnit: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11, marginBottom: 4 },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  tabActive: { backgroundColor: 'rgba(56,189,248,0.18)', borderColor: 'rgba(56,189,248,0.55)' },
  tabText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  tabTextActive: { color: colors.text },
  empty: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 20, paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56,189,248,0.12)',
  },
  rowTitle: { color: colors.text, fontFamily: fonts.medium, fontSize: 13.5 },
  rowMeta: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10.5, marginTop: 3 },
  rowDistance: { color: colors.muted, fontFamily: fonts.tabular, fontSize: 11 },
});
