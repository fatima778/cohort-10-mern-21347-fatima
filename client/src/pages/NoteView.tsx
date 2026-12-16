import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import { PencilIcon, TrashIcon } from '../components/Icons';
import Loader from '../components/Loader';
import RichTextViewer from '../components/RichTextViewer';
import { deleteNote, fetchNote } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import type { Note } from '../types/note';

export default function NoteView(): ReactElement {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;

    let ignore = false;

    const loadNote = async (): Promise<void> => {
      try {
        const data = await fetchNote(id);
        if (!ignore) setNote(data);
      } catch (err) {
        if (!ignore) setLoadError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void loadNote();

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleDelete = async (): Promise<void> => {
    if (!id) return;

    setDeleting(true);
    setError('');

    try {
      await deleteNote(id);
      navigate('/dashboard');
    } catch (err) {
      setConfirmOpen(false);
      setError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading note..." />;
  }

  if (loadError || !note) {
    return (
      <div className="page-message">
        <p className="form-error" role="alert">
          {loadError || 'Note not found'}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </button>
      </div>
    );
  }

  const hasContent = note.content.trim() !== '';

  return (
    <div className="editor-page">
      <div className="view-header">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
          ← Back
        </button>

        <div className="view-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate(`/notes/${note._id}/edit`)}
          >
            <PencilIcon />
            Edit
          </button>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
            <TrashIcon />
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <article className="view-card">
        <h1 className="view-title">{note.title}</h1>
        <p className="view-date">Updated {new Date(note.updatedAt).toLocaleString()}</p>

        {hasContent ? (
          <RichTextViewer content={note.content} />
        ) : (
          <p className="view-empty">This note has no content yet.</p>
        )}
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this note?"
        message="This cannot be undone. The note will be removed for good."
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
