import { useEffect, useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import RichTextEditor from '../components/RichTextEditor';
import { createNote, fetchNote, updateNote } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';

const MAX_TITLE_LENGTH = 150;

export default function NoteEditor(): ReactElement {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [initialContent, setInitialContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(id !== undefined);
  const [loadError, setLoadError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // when editing, load the existing note first
  useEffect(() => {
    if (!id) return;

    let ignore = false;

    const loadNote = async (): Promise<void> => {
      try {
        const note = await fetchNote(id);
        if (ignore) return;
        setTitle(note.title);
        setContent(note.content);
        setInitialContent(note.content);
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

  const handleSave = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter a title');
      return;
    }

    setSaving(true);

    try {
      if (id) {
        await updateNote(id, { title: cleanTitle, content });
      } else {
        await createNote({ title: cleanTitle, content });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader label="Loading note..." />;
  }

  if (loadError) {
    return (
      <div className="page-message">
        <p className="form-error" role="alert">
          {loadError}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="editor-page">
      <div className="editor-header">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
          ← Back
        </button>
        <h1>{id ? 'Edit note' : 'New note'}</h1>
      </div>

      <form className="editor-card form" onSubmit={handleSave}>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            className="title-input"
            placeholder="Give your note a title"
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="field">
          <span className="field-label">Content</span>
          <RichTextEditor initialContent={initialContent} onChange={setContent} />
        </div>

        <div className="editor-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={saving}
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </button>

        </div>
      </form>

    </div>
  );
}
