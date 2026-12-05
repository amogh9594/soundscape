import type { SoundNote } from '../types';
import { AUDIO_BUCKET, NOTES_TABLE, ensureAnonymousSession, isSupabaseConfigured, supabase } from './supabase';
import { MOCK_NOTES } from './mockData';

type Row = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  category: SoundNote['category'];
  mood: string[] | null;
  audio_url: string | null;
  duration: number;
  created_at: string;
  author: string;
  visibility: SoundNote['visibility'];
  reactions: SoundNote['reactions'] | null;
};

const fromRow = (r: Row): SoundNote => ({
  id: r.id,
  title: r.title,
  lat: r.lat,
  lng: r.lng,
  category: r.category,
  mood: r.mood ?? [],
  audioUrl: r.audio_url,
  duration: r.duration,
  createdAt: r.created_at,
  author: r.author ?? 'Anonymous',
  visibility: r.visibility ?? 'public',
  reactions: r.reactions ?? { heart: 0, headphones: 0, spark: 0 },
});

/** Local, in-memory store used when Supabase env vars are missing. */
const localStore: SoundNote[] = [...MOCK_NOTES];

export async function listNotes(): Promise<SoundNote[]> {
  if (!supabase) return [...localStore];
  await ensureAnonymousSession();
  const { data, error } = await supabase
    .from(NOTES_TABLE)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) {
    console.warn('[soundscape] listNotes failed, using demo data:', error.message);
    return [...localStore];
  }
  return (data as Row[]).map(fromRow);
}

export async function createNote(note: SoundNote): Promise<SoundNote> {
  if (!supabase) {
    localStore.unshift(note);
    return note;
  }
  await ensureAnonymousSession();
  const { data, error } = await supabase
    .from(NOTES_TABLE)
    .insert({
      title: note.title,
      lat: note.lat,
      lng: note.lng,
      category: note.category,
      mood: note.mood,
      audio_url: note.audioUrl,
      duration: note.duration,
      author: note.author,
      visibility: note.visibility,
      reactions: note.reactions,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return fromRow(data as Row);
}

export async function reactToNote(
  noteId: string,
  reaction: keyof SoundNote['reactions'],
): Promise<void> {
  if (!supabase) {
    const local = localStore.find((n) => n.id === noteId);
    if (local) local.reactions[reaction] += 1;
    return;
  }
  const { error } = await supabase.rpc('increment_reaction', {
    note_id: noteId,
    reaction,
  });
  if (error) console.warn('[soundscape] reaction failed:', error.message);
}

/**
 * Uploads a recorded file. In demo mode the local file URI is returned so
 * playback still works inside the running app.
 */
export async function uploadAudio(localUri: string, noteId: string): Promise<string> {
  if (!supabase) return localUri;
  await ensureAnonymousSession();
  const response = await fetch(localUri);
  const blob = await response.blob();
  const ext = localUri.split('.').pop() ?? 'm4a';
  const path = `${noteId}.${ext}`;
  const { error } = await supabase.storage.from(AUDIO_BUCKET).upload(path, blob, {
    contentType: ext === 'webm' ? 'audio/webm' : 'audio/m4a',
    upsert: true,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from(AUDIO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
