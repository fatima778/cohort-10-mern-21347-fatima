import api from './axios';
import type { Note, NoteInput, NotesPage, NotesQuery } from '../types/note';

export const fetchNotes = async (query: NotesQuery): Promise<NotesPage> => {
  const res = await api.get<NotesPage>('/notes', {
    params: {
      search: query.search || undefined,
      sort: query.sort,
      range: query.range,
      page: query.page,
      limit: query.limit,
    },
  });
  return res.data;
};

export const fetchNote = async (id: string): Promise<Note> => {
  const res = await api.get<{ note: Note }>(`/notes/${id}`);
  return res.data.note;
};

export const createNote = async (data: NoteInput): Promise<Note> => {
  const res = await api.post<{ note: Note }>('/notes', data);
  return res.data.note;
};

export const updateNote = async (id: string, data: NoteInput): Promise<Note> => {
  const res = await api.put<{ note: Note }>(`/notes/${id}`, data);
  return res.data.note;
};

export const deleteNote = async (id: string): Promise<void> => {
  await api.delete(`/notes/${id}`);
};
