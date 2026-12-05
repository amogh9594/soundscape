import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '../components/Glass';
import { Icon } from '../components/Icon';
import { useLocation } from '../contexts/LocationContext';
import { MOCK_WALKS, ORIGIN } from '../services/mockData';
import { colors, fonts, radii } from '../theme';
import { metersFrom } from '../utils/geo';
import type { AudioWalk } from '../types';

const PREVIEW_W = 260;
const PREVIEW_H = 110;
const PREVIEW_MAX_M = 260;

function RoutePreview({ walk }: { walk: AudioWalk }) {
  const accent = walk.accent === 'violet' ? colors.violet : colors.cyan;
  const points = walk.route.map((point) => {
    const { east, north } = metersFrom(ORIGIN, point);
    const scale = PREVIEW_W / 2 / PREVIEW_MAX_M;
    return {
      x: PREVIEW_W / 2 + east * scale,
      y: PREVIEW_H / 2 - north * scale * (PREVIEW_H / PREVIEW_W) * 1.8,
    };
  });

  const d = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      const prev = points[i - 1];
      const cx = (prev.x + p.x) / 2;
      const cy = (prev.y + p.y) / 2;
      return `Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}`;
    })
    .join(' ');

  return (
    <Svg width={PREVIEW_W} height={PREVIEW_H}>
      <Path d={d} stroke={accent} strokeWidth={2} fill="none" opacity={0.9} />
      {points.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 5 : 3} fill={i === 0 ? '#FFFFFF' : accent} />
      ))}
    </Svg>
  );
}

export default function WalksScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSimProgress } = useLocation();

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Back">
          <Icon name="chevron" size={18} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Audio Walks</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Curated routes through your city. Each pin plays as you reach it.
        </Text>

        {MOCK_WALKS.map((walk) => (
          <Glass key={walk.id} radius={radii.xl} style={styles.card}>
            <View style={styles.previewWrap}>
              <RoutePreview walk={walk} />
              <LinearGradient
                colors={['transparent', 'rgba(8,12,24,0.9)']}
                style={StyleSheet.absoluteFillObject}
                pointerEvents="none"
              />
            </View>

            <View style={styles.cardBody}>
              <Text style={styles.walkTitle}>{walk.title}</Text>
              <Text style={styles.walkSubtitle}>{walk.subtitle}</Text>

              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Icon name="walk" size={12} color={colors.muted} />
                  <Text style={styles.metaText}>{walk.distanceKm} km</Text>
                </View>
                <View style={styles.metaItem}>
                  <Icon name="pin" size={12} color={colors.muted} />
                  <Text style={styles.metaText}>{walk.pinCount} pins</Text>
                </View>
                <View style={styles.metaItem}>
                  <Icon name="wave" size={12} color={colors.muted} />
                  <Text style={styles.metaText}>{walk.durationMin} min</Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  setSimProgress(0);
                  router.back();
                }}
                style={styles.beginButton}
              >
                <Text style={styles.beginText}>Begin Walk</Text>
                <Icon name="play" size={12} color="#05070F" strokeWidth={2.6} />
              </Pressable>
            </View>
          </Glass>
        ))}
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
  content: { paddingHorizontal: 16, paddingBottom: 40, gap: 16 },
  intro: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 19 },
  card: { overflow: 'hidden' },
  previewWrap: { alignItems: 'center', paddingTop: 12 },
  cardBody: { padding: 16, paddingTop: 4 },
  walkTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17 },
  walkSubtitle: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, marginTop: 5, lineHeight: 18 },
  metaRow: { flexDirection: 'row', gap: 16, marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11 },
  beginButton: {
    marginTop: 16,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.cyan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  beginText: { color: '#05070F', fontFamily: fonts.semibold, fontSize: 13 },
});
