import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { deleteNote, fetchNotes } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import NoteCard from '../components/NoteCard';
import NotesToolbar from '../components/NotesToolbar';
import Pagination from '../components/Pagination';
import type { Note, Pagination as PaginationInfo, RangeOption, SortOption } from '../types/note';

const PAGE_SIZE = 12;

export default function Dashboard(): ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState<Note[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const [search, setSearch] = useState<string>('');
  const [range, setRange] = useState<RangeOption>('all');
  const [sort, setSort] = useState<SortOption>('newest');
  const [page, setPage] = useState<number>(1);

  const [reloadKey, setReloadKey] = useState<number>(0);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string>('');

  // we search after the person stops typing, not on every key press
  const debouncedSearch = useDebounce(search.trim());

  // a new search should start again from the first page
  const [lastSearch, setLastSearch] = useState<string>(debouncedSearch);
  if (lastSearch !== debouncedSearch) {
    setLastSearch(debouncedSearch);
    setPage(1);
  }

  useEffect(() => {
    let ignore = false;

    const loadNotes = async (): Promise<void> => {
      setLoading(true);
      setError('');

      try {
        const data = await fetchNotes({
          search: debouncedSearch,
          sort,
          range,
          page,
          limit: PAGE_SIZE,
        });
        if (ignore) return;
        setNotes(data.notes);
        setPagination(data.pagination);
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
  }, [debouncedSearch, sort, range, page, reloadKey]);

  const hasFilters = search.trim() !== '' || range !== 'all' || sort !== 'newest';

  const handleRangeChange = (value: RangeOption): void => {
    setRange(value);
    setPage(1);
  };

  const handleSortChange = (value: SortOption): void => {
    setSort(value);
    setPage(1);
  };

  const handleClear = (): void => {
    setSearch('');
    setRange('all');
    setSort('newest');
    setPage(1);
  };

  const handlePageChange = (nextPage: number): void => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!noteToDelete) return;

    setDeleting(true);
    setActionError('');

    try {
      await deleteNote(noteToDelete._id);
      setNoteToDelete(null);

      // if the last note of a page was deleted, go one page back
      if (notes.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setReloadKey((key) => key + 1);
      }
    } catch (err) {
      setNoteToDelete(null);
      setActionError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  const initial = (user?.name ?? '?').charAt(0).toUpperCase();
  const total = pagination?.total ?? 0;
  const showFirstLoader = loading && notes.length === 0 && !error;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <button
            type="button"
            className="avatar avatar-btn"
            aria-label="Open your profile"
            title="Profile"
            onClick={() => navigate('/profile')}
          >
            {initial}
          </button>
          <div>
            <h1 className="dashboard-title">My Notes</h1>
            <p className="dashboard-user">Hi, {user?.name}</p>
          </div>
        </div>

        <div className="dashboard-actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/notes/new')}>
            + New Note
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <NotesToolbar
        search={search}
        range={range}
        sort={sort}
        hasFilters={hasFilters}
        onSearchChange={setSearch}
        onRangeChange={handleRangeChange}
        onSortChange={handleSortChange}
        onClear={handleClear}
      />

      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}

      {showFirstLoader && <Loader label="Loading your notes..." />}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && notes.length === 0 && !hasFilters && (
        <div className="empty-state">
          <div className="empty-planet" aria-hidden="true" />
          <h2>No notes yet</h2>
          <p>Capture your first idea. It only takes a few seconds.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/notes/new')}>
            Create your first note
          </button>
        </div>
      )}

      {!loading && !error && notes.length === 0 && hasFilters && (
        <div className="empty-state">
          <div className="empty-planet" aria-hidden="true" />
          <h2>No matching notes</h2>
          <p>Nothing matches your search or filters. Try something else.</p>
          <button type="button" className="btn btn-secondary" onClick={handleClear}>
            Clear search and filters
          </button>
        </div>
      )}

      {notes.length > 0 && !error && (
        <>
          <p className="notes-count">
            {total} {total === 1 ? 'note' : 'notes'}
          </p>
          <div className={loading ? 'notes-grid is-loading' : 'notes-grid'}>
            {notes.map((note, index) => (
              <NoteCard
                key={note._id}
                note={note}
                colorIndex={index}
                onOpen={(id) => navigate(`/notes/${id}`)}
                onEdit={(id) => navigate(`/notes/${id}/edit`)}
                onDelete={setNoteToDelete}
              />
            ))}
          </div>
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <ConfirmDialog
        open={noteToDelete !== null}
        title="Delete this note?"
        message={`"${noteToDelete?.title ?? ''}" will be removed for good. This cannot be undone.`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setNoteToDelete(null)}
      />
    </div>
  );
}
