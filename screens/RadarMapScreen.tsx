import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RadarCanvas } from '../components/RadarCanvas';
import { TopPill } from '../components/TopPill';
import { MiniPlayer } from '../components/MiniPlayer';
import { MicFab } from '../components/MicFab';
import { SimSlider } from '../components/SimSlider';
import { StorySheet } from '../components/StorySheet';
import { useLocation } from '../contexts/LocationContext';
import { useNotes } from '../contexts/NotesContext';
import { useProximityAudio } from '../hooks/useProximityAudio';
import { reactToNote } from '../services/notesApi';
import { NEIGHBORHOOD, ORIGIN } from '../services/mockData';
import { colors, fonts } from '../theme';
import type { NoteFilter, SoundNote } from '../types';

export default function RadarMapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { notes, error } = useNotes();
  const { location, mode, simProgress, setSimProgress, setMode } = useLocation();

  const [filter, setFilter] = useState<NoteFilter>('all');
  const [sheetNote, setSheetNote] = useState<SoundNote | null>(null);

  const filteredNotes = useMemo(() => {
    if (filter === 'all') return notes;
    if (filter === 'story') return notes.filter((n) => n.category === 'story' || n.category === 'secret');
    return notes.filter((n) => n.category === 'ambient');
  }, [notes, filter]);

  const audio = useProximityAudio({ notes: filteredNotes, location, enabled: true });

  const radarSize = Math.min(width - 28, height * 0.46, 420);

  return (
    <View style={styles.root}>
      <View style={{ paddingTop: insets.top + 10 }}>
        <TopPill
          neighborhood={NEIGHBORHOOD}
          count={filteredNotes.length}
          filter={filter}
          onChangeFilter={setFilter}
          onOpenWalks={() => router.push('/walks')}
          onOpenPassport={() => router.push('/passport')}
        />
      </View>

      <View style={styles.radarWrap}>
        <RadarCanvas
          size={radarSize}
          notes={filteredNotes}
          user={location}
          origin={ORIGIN}
          activeId={audio.activeNote?.id ?? null}
          onPressNote={(note) => {
            audio.selectNote(note);
            setSheetNote(note);
          }}
        />
        {audio.volume > 0.02 ? (
          <Text style={styles.liveHint}>
            Now playing · {Math.round(audio.volume * 100)}% volume
          </Text>
        ) : (
          <Text style={styles.liveHint}>Walk within 25m of a bloom to hear it</Text>
        )}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 14 }]}>
        <SimSlider
          progress={simProgress}
          onChange={setSimProgress}
          mode={mode}
          onUseGps={() => setMode(mode === 'gps' ? 'sim' : 'gps')}
        />
        <View style={styles.playerWrap}>
          <View style={styles.fabWrap}>
            <MicFab onPress={() => router.push('/studio')} />
          </View>
          <MiniPlayer
            note={audio.activeNote}
            distance={audio.distance}
            volume={audio.volume}
            isPlaying={audio.isPlaying}
            progress={audio.progress}
            autoFade={audio.autoFade}
            onOpen={() => audio.activeNote && setSheetNote(audio.activeNote)}
            onTogglePlay={audio.togglePlay}
            onToggleAutoFade={() => audio.setAutoFade(!audio.autoFade)}
          />
        </View>
      </View>

      <StorySheet
        note={sheetNote}
        distance={audio.distance}
        progress={audio.progress}
        volume={audio.volume}
        isPlaying={audio.isPlaying}
        autoFade={audio.autoFade}
        onClose={() => setSheetNote(null)}
        onTogglePlay={audio.togglePlay}
        onToggleAutoFade={() => audio.setAutoFade(!audio.autoFade)}
        onSeek={audio.seek}
        onReact={(key) => {
          if (!sheetNote) return;
          const next: SoundNote = {
            ...sheetNote,
            reactions: { ...sheetNote.reactions, [key]: sheetNote.reactions[key] + 1 },
          };
          setSheetNote(next);
          reactToNote(sheetNote.id, key).catch(() => undefined);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  radarWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  liveHint: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 11,
    marginTop: 6,
    letterSpacing: 0.3,
  },
  errorText: { color: colors.danger, fontFamily: fonts.regular, fontSize: 11, marginTop: 6 },
  bottom: { gap: 10 },
  playerWrap: { marginTop: 26 },
  fabWrap: { position: 'absolute', top: -34, alignSelf: 'center', zIndex: 5 },
});
