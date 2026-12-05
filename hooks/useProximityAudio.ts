import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Audio, type AVPlaybackStatus } from 'expo-av';
import type { LatLng, SoundNote } from '../types';
import { clamp, haversineMeters } from '../utils/geo';

export const FADE_START_M = 25;
export const FULL_VOLUME_M = 5;

interface Options {
  notes: SoundNote[];
  location: LatLng;
  enabled: boolean;
}

export interface ProximityAudio {
  activeNote: SoundNote | null;
  nearestNote: SoundNote | null;
  distance: number | null;
  volume: number;
  isPlaying: boolean;
  progress: number;
  autoFade: boolean;
  setAutoFade: (value: boolean) => void;
  selectNote: (note: SoundNote | null) => void;
  togglePlay: () => void;
  seek: (ratio: number) => void;
  audioError: string | null;
}

/**
 * The proximity auto-fade engine.
 *
 * Distance -> volume curve: silent at 25 m, full at 5 m (linear in between).
 * With Auto-Walk off, only a manually tapped note plays (at full volume).
 */
export function useProximityAudio({ notes, location, enabled }: Options): ProximityAudio {
  const [manualNote, setManualNote] = useState<SoundNote | null>(null);
  const [manualPlaying, setManualPlaying] = useState(false);
  const [autoFade, setAutoFade] = useState(true);
  const [progress, setProgress] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const soundRef = useRef<Audio.Sound | null>(null);
  const syntheticTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [syntheticPlaying, setSyntheticPlaying] = useState(false);

  const withDistance = useMemo(() => {
    return notes
      .map((note) => ({
        note,
        d: haversineMeters(location, { latitude: note.lat, longitude: note.lng }),
      }))
      .sort((a, b) => a.d - b.d);
  }, [notes, location]);

  const nearestNote = withDistance.length ? withDistance[0].note : null;
  const nearestDistance = withDistance.length ? withDistance[0].d : null;

  const activeNote = manualNote ?? nearestNote;
  const distance = useMemo(() => {
    if (!activeNote) return null;
    return haversineMeters(location, { latitude: activeNote.lat, longitude: activeNote.lng });
  }, [activeNote, location]);

  const proximityVolume = useMemo(() => {
    if (!enabled || !autoFade || !nearestDistance) return 0;
    if (nearestDistance >= FADE_START_M) return 0;
    return clamp((FADE_START_M - nearestDistance) / (FADE_START_M - FULL_VOLUME_M), 0, 1);
  }, [enabled, autoFade, nearestDistance]);

  const volume = manualNote ? (manualPlaying ? 1 : 0) : proximityVolume;
  const isPlaying = volume > 0.02;

  // Load / unload the audio source whenever the active note changes.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      const current = soundRef.current;
      soundRef.current = null;
      if (current) {
        await current.unloadAsync().catch(() => undefined);
      }
      setProgress(0);
      setAudioError(null);
      if (!activeNote) return;
      if (!activeNote.audioUrl) {
        setSyntheticPlaying(true);
        return;
      }
      setSyntheticPlaying(false);
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: activeNote.audioUrl },
          { shouldPlay: false, volume: 0, isLooping: false },
          (status: AVPlaybackStatus) => {
            if (!status.isLoaded) return;
            if (status.durationMillis) {
              setProgress(clamp(status.positionMillis / status.durationMillis, 0, 1));
            }
            if (status.didJustFinish) setProgress(0);
          },
        );
        if (cancelled) {
          await sound.unloadAsync().catch(() => undefined);
          return;
        }
        soundRef.current = sound;
      } catch (e) {
        setAudioError(e instanceof Error ? e.message : 'Audio unavailable');
        setSyntheticPlaying(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [activeNote?.id]);

  // Push volume + play/pause to the sound object.
  useEffect(() => {
    const sound = soundRef.current;
    if (!sound) return;
    let cancelled = false;
    (async () => {
      try {
        await sound.setVolumeAsync(clamp(volume, 0, 1));
        if (cancelled) return;
        if (isPlaying) await sound.playAsync();
        else await sound.pauseAsync();
      } catch {
        /* player may be unloading */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [volume, isPlaying]);

  // Synthetic timeline for demo notes that have no audio file.
  useEffect(() => {
    if (syntheticTimer.current) {
      clearInterval(syntheticTimer.current);
      syntheticTimer.current = null;
    }
    if (!syntheticPlaying || !isPlaying || !activeNote) return;
    syntheticTimer.current = setInterval(() => {
      setProgress((p) => {
        const step = 0.1 / Math.max(activeNote.duration, 5);
        return p + step >= 1 ? 0 : p + step;
      });
    }, 100);
    return () => {
      if (syntheticTimer.current) clearInterval(syntheticTimer.current);
      syntheticTimer.current = null;
    };
  }, [syntheticPlaying, isPlaying, activeNote?.id]);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync().catch(() => undefined);
      if (syntheticTimer.current) clearInterval(syntheticTimer.current);
    };
  }, []);

  const selectNote = useCallback((note: SoundNote | null) => {
    setManualNote(note);
    setManualPlaying(Boolean(note));
  }, []);

  const togglePlay = useCallback(() => {
    if (manualNote) {
      setManualPlaying((p) => !p);
      return;
    }
    setManualNote(nearestNote);
    setManualPlaying(true);
  }, [manualNote, nearestNote]);

  const seek = useCallback(
    (ratio: number) => {
      const next = clamp(ratio, 0, 1);
      setProgress(next);
      const sound = soundRef.current;
      if (sound && activeNote) {
        sound
          .setPositionAsync(next * activeNote.duration * 1000)
          .catch(() => undefined);
      }
    },
    [activeNote],
  );

  return {
    activeNote,
    nearestNote,
    distance,
    volume,
    isPlaying,
    progress,
    autoFade,
    setAutoFade,
    selectNote,
    togglePlay,
    seek,
    audioError,
  };
}
