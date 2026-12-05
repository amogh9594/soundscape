import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Location from 'expo-location';
import { ORIGIN, simPosition } from '../services/mockData';
import type { LatLng } from '../types';

type Mode = 'gps' | 'sim';
type PermissionState = 'unknown' | 'granted' | 'denied';

interface LocationContextValue {
  location: LatLng;
  mode: Mode;
  setMode: (mode: Mode) => void;
  simProgress: number;
  setSimProgress: (progress: number) => void;
  permission: PermissionState;
  usingGps: boolean;
  origin: LatLng;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [permission, setPermission] = useState<PermissionState>('unknown');
  const [gps, setGps] = useState<LatLng | null>(null);
  const [mode, setMode] = useState<Mode>('sim');
  const [simProgress, setSimProgress] = useState(0.08);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (status !== 'granted') {
          setPermission('denied');
          setMode('sim');
          return;
        }
        setPermission('granted');
        const last = await Location.getLastKnownPositionAsync();
        if (last && !cancelled) setGps({ latitude: last.coords.latitude, longitude: last.coords.longitude });
        sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 4,
            timeInterval: 3000,
          },
          (pos) => {
            setGps({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
          },
        );
      } catch {
        if (!cancelled) {
          setPermission('denied');
          setMode('sim');
        }
      }
    })();

    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  const location = useMemo<LatLng>(() => {
    if (mode === 'gps' && gps) return gps;
    return simPosition(simProgress);
  }, [mode, gps, simProgress]);

  const updateProgress = useCallback((progress: number) => {
    setSimProgress(Math.min(1, Math.max(0, progress)));
    setMode('sim');
  }, []);

  const value = useMemo<LocationContextValue>(
    () => ({
      location,
      mode,
      setMode,
      simProgress,
      setSimProgress: updateProgress,
      permission,
      usingGps: mode === 'gps' && Boolean(gps),
      origin: ORIGIN,
    }),
    [location, mode, permission, simProgress, updateProgress],
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used inside <LocationProvider>');
  return ctx;
}
