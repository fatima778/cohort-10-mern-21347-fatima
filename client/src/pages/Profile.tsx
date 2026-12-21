import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchNotes } from '../api/notesApi';

export default function Profile(): ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [totalNotes, setTotalNotes] = useState<number | null>(null);

  // we only need the total, so one note per page is enough
  useEffect(() => {
    let ignore = false;

    const loadTotal = async (): Promise<void> => {
      try {
        const data = await fetchNotes({
          search: '',
          sort: 'newest',
          range: 'all',
          page: 1,
          limit: 1,
        });
        if (!ignore) setTotalNotes(data.pagination.total);
      } catch {
        // the number is a small extra, so the page still works without it
        if (!ignore) setTotalNotes(null);
      }
    };

    void loadTotal();

    return () => {
      ignore = true;
    };
  }, []);

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  const name = user?.name ?? '';
  const initial = (name || '?').charAt(0).toUpperCase();

  return (
    <div className="editor-page">
      <div className="editor-header">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
          ← Back
        </button>
        <h1>Profile</h1>
      </div>

      <section className="profile-card">
        <span className="profile-avatar" aria-hidden="true">
          {initial}
        </span>

        <h2 className="profile-name">{name}</h2>
        <p className="profile-email">{user?.email}</p>

        <dl className="profile-details">
          <div>
            <dt>Name</dt>
            <dd>{name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>Total notes</dt>
            <dd>{totalNotes === null ? '-' : totalNotes}</dd>
          </div>
        </dl>

        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          Log out
        </button>
      </section>
    </div>
  );
}
