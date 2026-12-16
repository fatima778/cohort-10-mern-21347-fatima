import type { CSSProperties, MouseEvent, ReactElement } from 'react';
import type { Note } from '../types/note';
import { getPreview } from '../utils/textPreview';
import { PencilIcon, TrashIcon } from './Icons';

const ACCENT_COUNT = 5;

interface NoteCardProps {
  note: Note;
  colorIndex: number;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (note: Note) => void;
}

export default function NoteCard({
  note,
  colorIndex,
  onOpen,
  onEdit,
  onDelete,
}: NoteCardProps): ReactElement {
  const preview = getPreview(note.content);
  const updated = new Date(note.updatedAt).toLocaleDateString();

  // the card tilts toward the mouse and a light follows the pointer
  const handleMove = (e: MouseEvent<HTMLElement>): void => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    card.style.setProperty('--rx', `${((0.5 - y) * 12).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${((x - 0.5) * 12).toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  };

  const handleLeave = (e: MouseEvent<HTMLElement>): void => {
    const card = e.currentTarget;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      className={`note-card accent-${colorIndex % ACCENT_COUNT}`}
      style={{ '--i': colorIndex } as CSSProperties}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* tapping the card only opens the note to read it */}
      <button type="button" className="note-main" onClick={() => onOpen(note._id)}>
        <h3>{note.title}</h3>
        <p className="note-preview">{preview || 'No content'}</p>
        <span className="note-date">Updated {updated}</span>
      </button>

      <div className="note-actions">
        <button
          type="button"
          className="icon-btn icon-edit"
          aria-label={`Edit ${note.title}`}
          title="Edit"
          onClick={() => onEdit(note._id)}
        >
          <PencilIcon />
        </button>
        <button
          type="button"
          className="icon-btn icon-delete"
          aria-label={`Delete ${note.title}`}
          title="Delete"
          onClick={() => onDelete(note)}
        >
          <TrashIcon />
        </button>
      </div>
    </article>
  );
}
