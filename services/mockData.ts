import type { AudioWalk, SoundNote } from '../types';
import { offsetMeters } from '../utils/geo';

/** Default map centre — FC Road, Pune. Change to your own city if you like. */
export const ORIGIN = { latitude: 18.5204, longitude: 73.8567 };

export const NEIGHBORHOOD = 'FC Road, Pune';

const at = (east: number, north: number) => {
  const p = offsetMeters(ORIGIN, east, north);
  return { lat: p.latitude, lng: p.longitude };
};

/**
 * Six seeded notes. They sit close to the "Simulate Walk" path so the
 * proximity auto-fade can be tested without leaving your desk.
 * audioUrl is null in demo mode -> the player runs a synthetic timeline.
 */
export const MOCK_NOTES: SoundNote[] = [
  {
    id: 'seed-1',
    title: 'The chai stall that never closes',
    ...at(-58, -95),
    category: 'story',
    mood: ['#LateNight', '#Chai'],
    audioUrl: null,
    duration: 28,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    author: 'Rhea',
    visibility: 'public',
    reactions: { heart: 24, headphones: 11, spark: 6 },
  },
  {
    id: 'seed-2',
    title: 'Rain on the old tin roof',
    ...at(-40, -60),
    category: 'ambient',
    mood: ['#Rain', '#Monsoon'],
    audioUrl: null,
    duration: 30,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    author: 'Kabir',
    visibility: 'public',
    reactions: { heart: 41, headphones: 33, spark: 12 },
  },
  {
    id: 'seed-3',
    title: 'Why this lane is called Silver Street',
    ...at(-14, -20),
    category: 'story',
    mood: ['#History', '#Heritage'],
    audioUrl: null,
    duration: 24,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
    author: 'Anaya',
    visibility: 'public',
    reactions: { heart: 18, headphones: 9, spark: 4 },
  },
  {
    id: 'seed-4',
    title: 'The bookshop cat, narrated',
    ...at(28, 20),
    category: 'story',
    mood: ['#Wholesome', '#Cats'],
    audioUrl: null,
    duration: 19,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    author: 'Dev',
    visibility: 'public',
    reactions: { heart: 57, headphones: 21, spark: 19 },
  },
  {
    id: 'seed-5',
    title: 'Evening aarti, three streets away',
    ...at(36, 62),
    category: 'ambient',
    mood: ['#Evening', '#Temple'],
    audioUrl: null,
    duration: 30,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    author: 'Meera',
    visibility: 'public',
    reactions: { heart: 36, headphones: 44, spark: 8 },
  },
  {
    id: 'seed-6',
    title: 'Secret spot: the rooftop stairwell',
    ...at(62, 95),
    category: 'secret',
    mood: ['#SecretSpot', '#Sunset'],
    audioUrl: null,
    duration: 22,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    author: 'Ishaan',
    visibility: 'public',
    reactions: { heart: 12, headphones: 7, spark: 15 },
  },
];

const routePoint = (east: number, north: number) => {
  const p = offsetMeters(ORIGIN, east, north);
  return { latitude: p.latitude, longitude: p.longitude };
};

export const MOCK_WALKS: AudioWalk[] = [
  {
    id: 'walk-heritage',
    title: 'Heritage Trail',
    subtitle: 'Colonial facades, old cinemas, one very loud temple',
    distanceKm: 2.4,
    pinCount: 12,
    durationMin: 38,
    accent: 'cyan',
    route: [
      routePoint(-120, -140),
      routePoint(-60, -70),
      routePoint(-20, -10),
      routePoint(30, 40),
      routePoint(90, 110),
      routePoint(140, 60),
    ],
  },
  {
    id: 'walk-rain',
    title: 'Monsoon Soundwalk',
    subtitle: 'Tin roofs, puddles and the best chai on the street',
    distanceKm: 1.6,
    pinCount: 8,
    durationMin: 26,
    accent: 'violet',
    route: [
      routePoint(-90, 120),
      routePoint(-40, 70),
      routePoint(10, 20),
      routePoint(60, -30),
      routePoint(110, -80),
    ],
  },
  {
    id: 'walk-night',
    title: 'Night Market Echoes',
    subtitle: 'After 11pm the whole lane turns into one long story',
    distanceKm: 3.1,
    pinCount: 15,
    durationMin: 52,
    accent: 'cyan',
    route: [
      routePoint(150, 130),
      routePoint(80, 90),
      routePoint(20, 30),
      routePoint(-50, -30),
      routePoint(-120, -90),
      routePoint(-160, -140),
    ],
  },
];

/** The simulated walking line (east/north metres) used by the debug slider. */
export const SIM_PATH = {
  start: { east: -70, north: -110 },
  end: { east: 70, north: 110 },
};

export function simPosition(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  return offsetMeters(
    ORIGIN,
    SIM_PATH.start.east + (SIM_PATH.end.east - SIM_PATH.start.east) * t,
    SIM_PATH.start.north + (SIM_PATH.end.north - SIM_PATH.start.north) * t,
  );
}
