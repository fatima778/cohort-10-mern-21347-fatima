import api from './axios';
import type { Note } from '../types/note';

export const fetchNotes = async (): Promise<Note[]> => {
  const res = await api.get<{ notes: Note[] }>('/notes');
  return res.data.notes;
};
