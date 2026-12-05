import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Glass } from './Glass';
import { Icon } from './Icon';
import { ProgressRing } from './ProgressRing';
import { Waveform } from './Waveform';
import { colors, fonts, radii } from '../theme';
import { formatDistance } from '../utils/geo';
import type { SoundNote } from '../types';

interface MiniPlayerProps {
  note: SoundNote | null;
  distance: number | null;
  volume: number;
  isPlaying: boolean;
  progress: number;
  autoFade: boolean;
  onOpen: () => void;
  onTogglePlay: () => void;
  onToggleAutoFade: () => void;
}

export function MiniPlayer({
  note,
  distance,
  volume,
  isPlaying,
  progress,
  autoFade,
  onOpen,
  onTogglePlay,
  onToggleAutoFade,
}: MiniPlayerProps) {
  return (
    <Glass radius={radii.xl} padded style={styles.wrap}>
      <Pressable onPress={note ? onOpen : undefined} style={styles.row}>
        <ProgressRing progress={progress} size={56} strokeWidth={2.5} color={colors.cyan}>
          <Waveform
            active={isPlaying}
            level={Math.max(0.25, volume)}
            bars={9}
            maxHeight={12}
            color={isPlaying ? colors.cyan : colors.muted}
          />
        </ProgressRing>

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {note ? note.title : 'No story in range'}
          </Text>
          <View style={styles.metaRow}>
            <Icon name="pin" size={11} color={colors.muted} />
            <Text style={styles.meta}>
              {note ? `${formatDistance(distance)} away` : 'Walk closer to a bloom'}
            </Text>
            <View style={styles.dot} />
            <Text style={styles.meta}>{Math.round(volume * 100)}% vol</Text>
          </View>
        </View>

        <Pressable
          onPress={onTogglePlay}
          disabled={!note}
          style={[styles.playButton, !note && styles.playButtonDisabled]}
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        >
          <Icon name={isPlaying ? 'pause' : 'play'} size={16} color="#05070F" strokeWidth={2.4} />
        </Pressable>
      </Pressable>

      <Pressable onPress={onToggleAutoFade} style={styles.autoRow} accessibilityRole="switch">
        <View style={[styles.toggle, autoFade && styles.toggleOn]}>
          <View style={[styles.knob, autoFade && styles.knobOn]} />
        </View>
        <Text style={styles.autoText}>Auto-fade by proximity</Text>
        <LinearGradient
          colors={autoFade ? ['rgba(56,189,248,0.25)', 'rgba(168,85,247,0.25)'] : ['transparent', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
      </Pressable>
    </Glass>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  meta: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11.5 },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.muted, marginHorizontal: 3 },
  playButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonDisabled: { backgroundColor: 'rgba(255,255,255,0.12)' },
  autoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 14,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    overflow: 'hidden',
  },
  toggle: {
    width: 30,
    height: 17,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    padding: 2,
  },
  toggleOn: { backgroundColor: 'rgba(56,189,248,0.55)' },
  knob: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#E2E8F0' },
  knobOn: { alignSelf: 'flex-end', backgroundColor: '#FFFFFF' },
  autoText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11.5, flex: 1 },
});
