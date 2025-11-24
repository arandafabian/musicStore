import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Utilidad para verificar roles
const hasAnyRole = (user, roles = []) => {
  if (!user) return false;
  if (user.rol && roles.includes(user.rol)) return true;
  if (Array.isArray(user.roles)) return user.roles.some(r => roles.includes(r));
  return false;
};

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
