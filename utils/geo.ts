import type { LatLng } from '../types';

const EARTH_RADIUS_M = 6371000;
const METERS_PER_DEG_LAT = 111320;

export function haversineMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Offset a coordinate by meters east / north. */
export function offsetMeters(origin: LatLng, east: number, north: number): LatLng {
  const dLat = north / METERS_PER_DEG_LAT;
  const mLng = METERS_PER_DEG_LAT * Math.cos((origin.latitude * Math.PI) / 180);
  const dLng = east / Math.max(mLng, 1);
  return { latitude: origin.latitude + dLat, longitude: origin.longitude + dLng };
}

/** Convert a lat/lng into local meters relative to an origin. */
export function metersFrom(origin: LatLng, point: LatLng): { east: number; north: number } {
  const north = (point.latitude - origin.latitude) * METERS_PER_DEG_LAT;
  const mLng = METERS_PER_DEG_LAT * Math.cos((origin.latitude * Math.PI) / 180);
  const east = (point.longitude - origin.longitude) * mLng;
  return { east, north };
}

export function formatDistance(meters: number | null): string {
  if (meters === null || Number.isNaN(meters)) return '--';
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function formatSeconds(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
