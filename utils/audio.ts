import { clamp } from './geo';

/** Map an expo-av metering value (dB, roughly -160..0) to 0..1. */
export function meteringToLevel(db: number | undefined | null): number {
  if (db === null || db === undefined) return 0;
  return clamp((db + 60) / 60, 0, 1);
}

export function uid(prefix = 'note'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
