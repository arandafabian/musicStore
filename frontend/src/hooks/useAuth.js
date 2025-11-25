import { useSelector, useDispatch } from 'react-redux';
import { signOut, refreshUser } from '../store/slice/authSlice';
import { resetCart } from '../store/slice/cartSlice';
import { ROLES } from '../constants';
import { hasAnyRole } from '../utils';

/**
 * Hook personalizado para manejo de autenticación
 * Simplifica el acceso a información del usuario y funciones de auth
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);

  const isAuthenticated = !!user;
  const isAdmin = hasAnyRole(user, ROLES.SOLO_ADMIN);
  const isUser = hasAnyRole(user, ROLES.SOLO_USUARIO);

  const logout = async () => {
    await dispatch(signOut());
    dispatch(resetCart());
  };

  return {
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isUser,
    logout,
    refreshUser: () => dispatch(refreshUser()),
    checkAuthStatus: () => dispatch(refreshUser()), // Alias for compatibility
  };
};
