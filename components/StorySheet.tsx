import React, { useCallback, useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { SonarRings } from './SonarRings';
import { Waveform } from './Waveform';
import { colors, fonts, radii } from '../theme';
import { formatCoords, formatSeconds } from '../utils/geo';
import type { SoundNote } from '../types';

const REACTIONS: { key: keyof SoundNote['reactions']; icon: IconName; label: string }[] = [
  { key: 'heart', icon: 'heart', label: 'Heart' },
  { key: 'headphones', icon: 'headphones', label: 'Headphones' },
  { key: 'spark', icon: 'spark', label: 'Spark' },
];

interface StorySheetProps {
  note: SoundNote | null;
  distance: number | null;
  progress: number;
  volume: number;
  isPlaying: boolean;
  autoFade: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onToggleAutoFade: () => void;
  onSeek: (ratio: number) => void;
  onReact: (key: keyof SoundNote['reactions']) => void;
}

export function StorySheet({
  note,
  distance,
  progress,
  volume,
  isPlaying,
  autoFade,
  onClose,
  onTogglePlay,
  onToggleAutoFade,
  onSeek,
  onReact,
}: StorySheetProps) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(720);

  const close = useCallback(() => {
    translateY.value = withTiming(760, { duration: 180 }, (finished) => {
      if (finished) runOnJS(onClose)();
    });
  }, [onClose, translateY]);

  useEffect(() => {
    if (note) {
      translateY.value = 760;
      translateY.value = withSpring(0, { damping: 22, stiffness: 190, mass: 0.9 });
    }
  }, [note?.id, translateY]);

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      translateY.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      if (event.translationY > 130 || event.velocityY > 900) {
        translateY.value = withTiming(760, { duration: 200 }, (finished) => {
          if (finished) runOnJS(onClose)();
        });
      } else {
        translateY.value = withSpring(0, { damping: 22, stiffness: 200 });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!note) return null;

  const durationMs = note.duration * 1000;

  return (
    <Modal transparent visible={Boolean(note)} animationType="none" onRequestClose={close} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={close} />
      <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }, sheetStyle]}>
        <GestureDetector gesture={pan}>
          <View style={styles.handleArea}>
            <View style={styles.handle} />
          </View>
        </GestureDetector>

        <View style={styles.visualizer}>
          <SonarRings size={86} active={isPlaying} color={colors.cyan} />
          <View style={styles.avatarWrap}>
            <LinearGradient
              colors={[colors.cyan, colors.violet]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{note.author.slice(0, 1).toUpperCase()}</Text>
            </LinearGradient>
          </View>
        </View>

        <Text style={styles.title}>{note.title}</Text>
        <Text style={styles.author}>
          {note.author} · {formatCoords(note.lat, note.lng)}
        </Text>

        <View style={styles.tagRow}>
          {note.mood.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
          <View style={styles.distanceTag}>
            <Icon name="walk" size={11} color={colors.cyan} />
            <Text style={styles.distanceText}>{distance !== null ? `${Math.round(distance)}m away` : '--'}</Text>
          </View>
        </View>

        <View style={styles.waveWrap}>
          <Waveform active={isPlaying} level={Math.max(0.3, volume)} bars={30} maxHeight={26} color={colors.cyan} />
        </View>

        <View style={styles.scrubRow}>
          <Text style={styles.time}>{formatSeconds(progress * durationMs)}</Text>
          <Pressable
            style={styles.scrubTrack}
            onPress={(event) => {
              const { locationX } = event.nativeEvent;
              onSeek(Math.min(1, Math.max(0, locationX / 260)));
            }}
          >
            <View style={styles.scrubBg} />
            <View style={[styles.scrubFill, { width: `${Math.min(100, Math.max(0, progress * 100))}%` }]}>
              <LinearGradient
                colors={[colors.cyan, colors.violet]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFillObject}
              />
            </View>
          </Pressable>
          <Text style={styles.time}>{formatSeconds(durationMs)}</Text>
        </View>

        <View style={styles.controls}>
          <Pressable onPress={onTogglePlay} style={styles.playButton} accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
            <Icon name={isPlaying ? 'pause' : 'play'} size={20} color="#05070F" strokeWidth={2.4} />
          </Pressable>

          <Pressable onPress={onToggleAutoFade} style={[styles.fadeChip, autoFade && styles.fadeChipOn]}>
            <Icon name="wave" size={13} color={autoFade ? colors.cyan : colors.muted} />
            <Text style={[styles.fadeText, autoFade && styles.fadeTextOn]}>Auto-fade</Text>
          </Pressable>
        </View>

        <View style={styles.reactions}>
          {REACTIONS.map((item) => (
            <Pressable key={item.key} onPress={() => onReact(item.key)} style={styles.reaction}>
              <Icon name={item.icon} size={16} color={colors.text} />
              <Text style={styles.reactionCount}>{note.reactions[item.key]}</Text>
            </Pressable>
          ))}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(3,5,12,0.55)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10,14,28,0.97)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 22,
    paddingTop: 6,
  },
  handleArea: { alignItems: 'center', paddingVertical: 10 },
  handle: { width: 44, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.22)' },
  visualizer: { height: 150, alignItems: 'center', justifyContent: 'center' },
  avatarWrap: { position: 'absolute' },
  avatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#05070F', fontFamily: fonts.bold, fontSize: 24 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 20, marginTop: 6 },
  author: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11.5, marginTop: 5 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  tagText: { color: colors.text, fontFamily: fonts.medium, fontSize: 11 },
  distanceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(56,189,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.4)',
  },
  distanceText: { color: colors.cyan, fontFamily: fonts.medium, fontSize: 11 },
  waveWrap: { alignItems: 'center', marginTop: 18 },
  scrubRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  scrubTrack: { flex: 1, height: 22, justifyContent: 'center' },
  scrubBg: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.14)' },
  scrubFill: { position: 'absolute', height: 3, borderRadius: 2, overflow: 'hidden' },
  time: { color: colors.muted, fontFamily: fonts.tabular, fontSize: 10.5, width: 34 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fadeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  fadeChipOn: { backgroundColor: 'rgba(56,189,248,0.14)', borderColor: 'rgba(56,189,248,0.45)' },
  fadeText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  fadeTextOn: { color: colors.text },
  reactions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  reaction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  reactionCount: { color: colors.text, fontFamily: fonts.medium, fontSize: 12 },
});
