import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchNotes } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import NoteCard from '../components/NoteCard';
import type { Note } from '../types/note';

export default function Dashboard(): ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let ignore = false;

    const loadNotes = async (): Promise<void> => {
      try {
        const data = await fetchNotes();
        if (!ignore) setNotes(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void loadNotes();

    return () => {
      ignore = true;
    };
  }, []);

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h2>My Notes</h2>
          <p className="dashboard-user">Logged in as {user?.name}</p>
        </div>
        <div className="dashboard-actions">
          <button type="button" onClick={() => navigate('/notes/new')}>
            New Note
          </button>
          <button type="button" className="secondary-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      {loading && <p className="page-message">Loading notes...</p>}

      {!loading && error && <p className="form-error">{error}</p>}

      {!loading && !error && notes.length === 0 && (
        <p className="page-message">You have no notes yet. Create your first one!</p>
      )}

      {!loading && !error && notes.length > 0 && (
        <div className="notes-grid">
          {notes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onOpen={(id) => navigate(`/notes/${id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
