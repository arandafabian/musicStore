// Servicio de productos

import { httpClient } from '../utils/http-client';

export const productoService = {
  getAll(filtros = {}) {
    const params = new URLSearchParams();
    
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    
    const queryString = params.toString();
    const endpoint = queryString ? `/api/productos?${queryString}` : '/api/productos';
    
    return httpClient.get(endpoint);
  },

  getById(id) {
    return httpClient.get(`/api/productos/${id}`);
  },

  create(producto) {
    return httpClient.post('/api/admin/productos', producto);
  },

  update(id, producto) {
    return httpClient.put(`/api/admin/productos/${id}`, producto);
  },

  delete(id) {
    return httpClient.delete(`/api/admin/productos/${id}`);
  },
};
