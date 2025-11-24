// Servicio de autenticación

import { httpClient } from '../utils/http-client';
import { storage } from '../utils/storage';

export const authService = {
  async login(email, contrasena) {
    const data = await httpClient.post('/api/auth/login', { email, contrasena });
    
    if (data.token) {
      storage.setToken(data.token);
    }
    
    return data;
  },

  async register(nombre, apellido, email, contrasena) {
    const data = await httpClient.post('/api/auth/registrar', { 
      nombre, 
      apellido, 
      email, 
      contrasena 
    });
    
    if (data.token) {
      storage.setToken(data.token);
    }
    
    return data;
  },

  logout() {
    storage.removeToken();
  },

  getToken() {
    return storage.getToken();
  },

  async getCurrentUser() {
    const token = storage.getToken();
    if (!token) return null;
    
    try {
      return await httpClient.get('/api/auth/me');
    } catch (error) {
      this.logout();
      return null;
    }
  },
};
