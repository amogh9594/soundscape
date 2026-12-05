export type NoteCategory = 'story' | 'ambient' | 'secret';
export type NoteVisibility = 'public' | 'friends' | 'capsule';
export type NoteFilter = 'all' | 'story' | 'ambient';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface Reactions {
  heart: number;
  headphones: number;
  spark: number;
}

export interface SoundNote {
  id: string;
  title: string;
  lat: number;
  lng: number;
  category: NoteCategory;
  mood: string[];
  audioUrl: string | null;
  duration: number;
  createdAt: string;
  author: string;
  visibility: NoteVisibility;
  reactions: Reactions;
}

export interface AudioWalk {
  id: string;
  title: string;
  subtitle: string;
  distanceKm: number;
  pinCount: number;
  durationMin: number;
  accent: 'cyan' | 'violet';
  route: LatLng[];
}

export interface PassportStats {
  notesPinned: number;
  storiesHeard: number;
  distanceWalkedKm: number;
}
