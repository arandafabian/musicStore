import { httpClient } from '../utils/http-client';
import { API_ENDPOINTS } from '../constants';

export const productoService = {
  getAll(filtros = {}) {
    const params = new URLSearchParams();
    
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    
    const queryString = params.toString();
    const endpoint = queryString 
      ? `${API_ENDPOINTS.PRODUCTOS.BASE}?${queryString}` 
      : API_ENDPOINTS.PRODUCTOS.BASE;
    
    return httpClient.get(endpoint);
  },

  getById(id) {
    return httpClient.get(API_ENDPOINTS.PRODUCTOS.BY_ID(id));
  },

  getResenas(id) {
    return httpClient.get(API_ENDPOINTS.PRODUCTOS.RESENAS(id));
  },

  crearResena(id, resenaData) {
    return httpClient.post(API_ENDPOINTS.PRODUCTOS.RESENAS(id), resenaData);
  },

  create(producto) {
    return httpClient.post(API_ENDPOINTS.PRODUCTOS.ADMIN_BASE, producto);
  },

  update(id, producto) {
    return httpClient.put(API_ENDPOINTS.PRODUCTOS.ADMIN_BY_ID(id), producto);
  },

  delete(id) {
    return httpClient.delete(API_ENDPOINTS.PRODUCTOS.ADMIN_BY_ID(id));
  },
};
