import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Glass } from '../components/Glass';
import { Icon } from '../components/Icon';
import { ProgressRing } from '../components/ProgressRing';
import { SonarRings } from '../components/SonarRings';
import { Waveform } from '../components/Waveform';
import { useRecorder, MAX_RECORD_MS } from '../hooks/useRecorder';
import { useLocation } from '../contexts/LocationContext';
import { useNotes } from '../contexts/NotesContext';
import { uploadAudio } from '../services/notesApi';
import { NEIGHBORHOOD } from '../services/mockData';
import { colors, fonts, radii } from '../theme';
import { uid } from '../utils/audio';
import { formatCoords, formatSeconds } from '../utils/geo';
import type { NoteCategory, NoteVisibility, SoundNote } from '../types';

const CATEGORIES: { key: NoteCategory; label: string }[] = [
  { key: 'story', label: 'Story' },
  { key: 'ambient', label: 'Ambient' },
  { key: 'secret', label: 'Secret Spot' },
];

const VISIBILITIES: { key: NoteVisibility; label: string }[] = [
  { key: 'public', label: 'Public' },
  { key: 'friends', label: 'Friends' },
  { key: 'capsule', label: 'Time Capsule' },
];

export default function RecordStudioScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const recorder = useRecorder();
  const { location } = useLocation();
  const { addNote } = useNotes();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoteCategory>('story');
  const [visibility, setVisibility] = useState<NoteVisibility>('public');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const remaining = Math.max(0, MAX_RECORD_MS - recorder.durationMs);
  const progress = recorder.durationMs / MAX_RECORD_MS;
  const canSave = Boolean(recorder.uri) && title.trim().length > 1 && !saving;

  const locationLabel = useMemo(
    () => `${NEIGHBORHOOD} · ${formatCoords(location.latitude, location.longitude)}`,
    [location.latitude, location.longitude],
  );

  const handleRecord = async () => {
    if (recorder.isRecording) {
      await recorder.stop();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    } else {
      await recorder.reset();
      await recorder.start();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
  };

  const handleSave = async () => {
    if (!recorder.uri || !canSave) return;
    setSaving(true);
    setSaveError(null);
    try {
      const id = uid();
      const audioUrl = await uploadAudio(recorder.uri, id);
      const note: SoundNote = {
        id,
        title: title.trim(),
        lat: location.latitude,
        lng: location.longitude,
        category,
        mood: category === 'ambient' ? ['#Ambient'] : category === 'secret' ? ['#SecretSpot'] : ['#Story'],
        audioUrl,
        duration: Math.max(1, Math.round(recorder.durationMs / 1000)),
        createdAt: new Date().toISOString(),
        author: 'You',
        visibility,
        reactions: { heart: 0, headphones: 0, spark: 0 },
      };
      await addNote(note);
      await recorder.reset();
      router.back();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Could not save the note');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => router.back()} style={styles.closeButton} accessibilityLabel="Close">
            <Icon name="close" size={18} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Record & Pin</Text>
          <View style={styles.closeButton} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.recordZone}>
            <SonarRings size={92} active={recorder.isRecording} color={recorder.isRecording ? colors.violet : colors.cyan} />
            <ProgressRing progress={progress} size={188} strokeWidth={4} color={colors.cyan}>
              <View style={styles.ringInner}>
                <Text style={styles.timer}>{formatSeconds(remaining)}</Text>
                <Waveform
                  active={recorder.isRecording}
                  level={recorder.level}
                  bars={13}
                  maxHeight={16}
                  color={recorder.isRecording ? colors.violet : colors.muted}
                />
                <Text style={styles.timerHint}>{recorder.isRecording ? 'listening' : 'tap to record'}</Text>
              </View>
            </ProgressRing>
            <Pressable onPress={handleRecord} style={styles.recordButton} accessibilityLabel="Record">
              <LinearGradient
                colors={recorder.isRecording ? ['#FB7185', '#A855F7'] : [colors.cyan, colors.violet]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.recordGradient}
              >
                <Icon name={recorder.isRecording ? 'stop' : 'mic'} size={24} color="#05070F" strokeWidth={2.2} />
              </LinearGradient>
            </Pressable>
            <Text style={styles.recordHint}>
              {recorder.isRecording ? 'Tap the square to stop (30s max)' : 'Tap to start · 30 seconds max'}
            </Text>
          </View>

          {recorder.uri ? (
            <Pressable onPress={recorder.togglePreview} style={styles.previewRow}>
              <Icon name={recorder.isPreviewing ? 'pause' : 'play'} size={15} color={colors.cyan} />
              <Text style={styles.previewText}>
                {recorder.isPreviewing ? 'Stop preview' : 'Preview your take'}
              </Text>
              <Text style={styles.previewTime}>{formatSeconds(recorder.durationMs)}</Text>
            </Pressable>
          ) : null}

          {recorder.error ? <Text style={styles.errorText}>{recorder.error}</Text> : null}

          <Glass radius={radii.lg} padded style={styles.block}>
            <Text style={styles.blockLabel}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What is this place about?"
              placeholderTextColor="rgba(148,163,184,0.7)"
              style={styles.input}
              maxLength={60}
            />
            <View style={styles.locationRow}>
              <Icon name="location" size={12} color={colors.cyan} />
              <Text style={styles.locationText} numberOfLines={1}>
                {locationLabel}
              </Text>
            </View>
          </Glass>

          <Glass radius={radii.lg} padded style={styles.block}>
            <Text style={styles.blockLabel}>Category</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((item) => {
                const active = item.key === category;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setCategory(item.key)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.blockLabel, styles.blockLabelSpaced]}>Visibility</Text>
            <View style={styles.chipRow}>
              {VISIBILITIES.map((item) => {
                const active = item.key === visibility;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setVisibility(item.key)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Glass>

          {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}

          <Pressable
            onPress={handleSave}
            disabled={!canSave}
            style={[styles.saveButton, !canSave && styles.saveDisabled]}
          >
            {saving ? (
              <ActivityIndicator color="#05070F" />
            ) : (
              <Text style={styles.saveText}>Pin this sound</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15 },
  content: { paddingHorizontal: 18, paddingBottom: 40, gap: 14 },
  recordZone: { alignItems: 'center', paddingVertical: 16 },
  ringInner: { alignItems: 'center', gap: 6 },
  timer: { color: colors.text, fontFamily: fonts.tabular, fontSize: 34, letterSpacing: 1 },
  timerHint: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
  recordButton: { marginTop: -34, marginBottom: 10 },
  recordGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.cyan,
    shadowOpacity: 0.8,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  recordHint: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11 },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(56,189,248,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.35)',
  },
  previewText: { color: colors.text, fontFamily: fonts.medium, fontSize: 12, flex: 1 },
  previewTime: { color: colors.muted, fontFamily: fonts.tabular, fontSize: 11 },
  block: { gap: 4 },
  blockLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 1.1, textTransform: 'uppercase' },
  blockLabelSpaced: { marginTop: 16 },
  input: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 16,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  locationText: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11, flex: 1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  chipActive: { backgroundColor: 'rgba(56,189,248,0.18)', borderColor: 'rgba(56,189,248,0.55)' },
  chipText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  chipTextActive: { color: colors.text },
  errorText: { color: colors.danger, fontFamily: fonts.regular, fontSize: 11 },
  saveButton: {
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveDisabled: { backgroundColor: 'rgba(255,255,255,0.14)' },
  saveText: { color: '#05070F', fontFamily: fonts.semibold, fontSize: 14, letterSpacing: 0.3 },
});
