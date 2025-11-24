import { createContext, useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { authService } from '../services';
import { decodeJwt, isTokenExpired } from '../utils/jwt';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = authService.getToken();
        if (!token) return;

        // Usar la función isTokenExpired para validar
        if (isTokenExpired(token)) {
          console.warn('Token expirado al iniciar');
          authService.logout();
          return;
        }

        const p = decodeJwt(token);
        const email = p.sub;
        const rol = p.role || null;

        setUser({
          email,
          rol,
          roles: rol ? [rol] : [],
          token,
        });
      } catch (e) {
        console.error('Error checking auth:', e);
        authService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Escuchar evento de token expirado disparado por http-client
    const handleTokenExpired = () => {
      console.warn('Token expirado detectado, cerrando sesión');
      setUser(null);
      // Opcionalmente redirigir al login
      window.location.href = '/auth';
    };

    window.addEventListener('token-expired', handleTokenExpired);

    return () => {
      window.removeEventListener('token-expired', handleTokenExpired);
    };
  }, []);

  const signUp = async (nombre, apellido, email, password) => {
    try {
      const data = await authService.register(nombre, apellido, email, password);

      const token = data.token;
      if (token) {
        const p = decodeJwt(token);
        const rol = p.role || null;
        setUser({
          id: data.id ?? null,
          email: data.email ?? p.sub ?? email,
          rol,
          roles: rol ? [rol] : [],
          token,
        });
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: { message: error.message } };
    }
  };

  const signIn = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      const token = data.token;
      if (token) {
        const p = decodeJwt(token);
        const rol = p.role || null;
        setUser({
          id: data.id ?? null,
          email: data.email ?? p.sub ?? email,
          rol,
          roles: rol ? [rol] : [],
          token,
        });
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: { message: error.message } };
    }
  };

  const signOut = async () => {
    try {
      authService.logout();
      setUser(null);
      return { error: null };
    } catch (error) {
      return { error: { message: error.message } };
    }
  };

  const value = { user, loading, signUp, signIn, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
