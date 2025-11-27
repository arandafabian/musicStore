import { Navigate, Outlet } from 'react-router-dom';
import { hasAnyRole } from '../utils';
import { useAuth } from '../hooks';

export function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!hasAnyRole(user, roles)) {
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
}
