import type { ReactElement } from 'react';
import type { Note } from '../types/note';
import { getPreview } from '../utils/textPreview';

interface NoteCardProps {
  note: Note;
  onOpen: (id: string) => void;
}

export default function NoteCard({ note, onOpen }: NoteCardProps): ReactElement {
  const preview = getPreview(note.content);
  const updated = new Date(note.updatedAt).toLocaleDateString();

  return (
    <button type="button" className="note-card" onClick={() => onOpen(note._id)}>
      <h3>{note.title}</h3>
      <p className="note-preview">{preview || 'No content'}</p>
      <span className="note-date">Updated {updated}</span>
    </button>
  );
}
