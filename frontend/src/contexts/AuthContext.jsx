// contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { apiService } from '../lib/api';
import { decodeJwt } from '../utils/jwt';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar sesión al cargar
  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = apiService.getStoredToken();
        if (!token) return;

        const p = decodeJwt(token);           // { sub, role, exp, ... }
        const expMs = (p.exp ?? 0) * 1000;
        if (Date.now() >= expMs) {
          apiService.logout();
          return;
        }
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
        apiService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const signUp = async (nombre, apellido, email, password) => {
    try {
      const data = await apiService.register(nombre, apellido, email, password);
      // data.token ya quedó guardado en localStorage por apiService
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
      const data = await apiService.login(email, password);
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
      apiService.logout();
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
