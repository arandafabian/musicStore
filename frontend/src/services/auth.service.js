// Servicio de autenticación

import { httpClient } from '../utils/http-client';
import { storage } from '../utils/storage';
import { API_ENDPOINTS } from '../constants';

export const authService = {
  async login(email, contrasena) {
    const data = await httpClient.post(API_ENDPOINTS.AUTH.LOGIN, { email, contrasena });
    
    if (data.token) {
      storage.setToken(data.token);
    }
    
    return data;
  },

  async register(nombre, apellido, email, contrasena) {
    const data = await httpClient.post(API_ENDPOINTS.AUTH.REGISTER, { 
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
      return await httpClient.get(API_ENDPOINTS.AUTH.ME);
    } catch (error) {
      this.logout();
      return null;
    }
  },
};
