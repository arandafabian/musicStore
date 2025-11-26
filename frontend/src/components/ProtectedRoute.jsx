import { Navigate, Outlet } from 'react-router-dom';
import { hasAnyRole } from '../utils';
import { useAuth } from '../hooks';
import { ROUTES } from '../constants';

export function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  
  if (!hasAnyRole(user, roles)) {
    return <Navigate to={ROUTES.HOME} replace />;
  }
  
  return <Outlet />;
}
