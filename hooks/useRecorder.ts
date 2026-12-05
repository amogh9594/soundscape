import { useCallback, useEffect, useRef, useState } from 'react';
import { Audio } from 'expo-av';
import { meteringToLevel } from '../utils/audio';
import { clamp } from '../utils/geo';

export const MAX_RECORD_MS = 30000;

export interface Recorder {
  isRecording: boolean;
  isPreviewing: boolean;
  durationMs: number;
  level: number;
  uri: string | null;
  error: string | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  reset: () => Promise<void>;
  togglePreview: () => Promise<void>;
}

export function useRecorder(): Recorder {
  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [durationMs, setDurationMs] = useState(0);
  const [level, setLevel] = useState(0);
  const [uri, setUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const previewRef = useRef<Audio.Sound | null>(null);
  const stoppingRef = useRef(false);

  const stop = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec || stoppingRef.current) return;
    stoppingRef.current = true;
    try {
      await rec.stopAndUnloadAsync();
      const next = rec.getURI();
      setUri(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Recording failed');
    } finally {
      recordingRef.current = null;
      setIsRecording(false);
      setLevel(0);
      stoppingRef.current = false;
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false }).catch(() => undefined);
    }
  }, []);

  const start = useCallback(async () => {
    try {
      setError(null);
      setUri(null);
      setDurationMs(0);
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        setError('Microphone permission is needed to record.');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });
      rec.setProgressUpdateInterval(80);
      rec.setOnRecordingStatusUpdate((status) => {
        if (status.isRecording) {
          if (status.durationMillis != null) setDurationMs(Math.min(status.durationMillis, MAX_RECORD_MS));
          setLevel(meteringToLevel(status.metering));
          if ((status.durationMillis ?? 0) >= MAX_RECORD_MS) {
            stop();
          }
        }
      });
      await rec.startAsync();
      recordingRef.current = rec;
      setIsRecording(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start recording');
      setIsRecording(false);
    }
  }, [stop]);

  const stopPreview = useCallback(async () => {
    const sound = previewRef.current;
    previewRef.current = null;
    setIsPreviewing(false);
    if (sound) await sound.unloadAsync().catch(() => undefined);
  }, []);

  const togglePreview = useCallback(async () => {
    if (!uri) return;
    if (previewRef.current) {
      await stopPreview();
      return;
    }
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true, volume: 1 },
        (status) => {
          if (status.isLoaded && status.didJustFinish) stopPreview();
        },
      );
      previewRef.current = sound;
      setIsPreviewing(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Preview failed');
    }
  }, [uri, stopPreview]);

  const reset = useCallback(async () => {
    await stopPreview();
    if (recordingRef.current) {
      await recordingRef.current.stopAndUnloadAsync().catch(() => undefined);
      recordingRef.current = null;
    }
    setIsRecording(false);
    setDurationMs(0);
    setLevel(0);
    setUri(null);
  }, [stopPreview]);

  useEffect(() => {
    return () => {
      recordingRef.current?.stopAndUnloadAsync().catch(() => undefined);
      previewRef.current?.unloadAsync().catch(() => undefined);
    };
  }, []);

  return {
    isRecording,
    isPreviewing,
    durationMs: clamp(durationMs, 0, MAX_RECORD_MS),
    level,
    uri,
    error,
    start,
    stop,
    reset,
    togglePreview,
  };
}
