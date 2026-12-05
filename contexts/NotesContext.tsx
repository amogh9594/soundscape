import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { SoundNote } from '../types';
import { createNote as createNoteRequest, listNotes } from '../services/notesApi';

interface NotesContextValue {
  notes: SoundNote[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addNote: (note: SoundNote) => Promise<void>;
}

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<SoundNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listNotes();
      setNotes(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load notes');
    } finally {
      setLoading(false);
    }
  }, []);

  const addNote = useCallback(async (note: SoundNote) => {
    const saved = await createNoteRequest(note);
    setNotes((prev) => [saved, ...prev]);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ notes, loading, error, refresh, addNote }),
    [notes, loading, error, refresh, addNote],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used inside <NotesProvider>');
  return ctx;
}
