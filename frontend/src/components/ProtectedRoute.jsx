import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { hasAnyRole } from '../utils';

export function ProtectedRoute({ roles }) {
  const { user } = useSelector((state) => state.auth);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!hasAnyRole(user, roles)) {
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
}
