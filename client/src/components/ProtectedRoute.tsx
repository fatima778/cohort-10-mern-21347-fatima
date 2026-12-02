import type { ReactElement } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute(): ReactElement {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="page-message">Loading...</p>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
