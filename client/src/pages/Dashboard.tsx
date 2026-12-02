import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Dashboard(): ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page-message">
      <h2>Welcome, {user?.name}</h2>
      <p>Your notes will show up here.</p>
      <button onClick={handleLogout}>Log out</button>
    </div>
  );
}
