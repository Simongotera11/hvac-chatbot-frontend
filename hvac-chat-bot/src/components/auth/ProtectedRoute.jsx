import { Fragment } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) {
    const next = pathname.startsWith('/manual/') ? '?next=' + encodeURIComponent(pathname) : '';
    return <Navigate to={'/login' + next} replace />;
  }
  return <Fragment key={user.id}>{children}</Fragment>;
}
