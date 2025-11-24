// Servicio de categorías

import { httpClient } from '../utils/http-client';

export const categoriaService = {
  getAll() {
    return httpClient.get('/api/categorias');
  },

  create(categoria) {
    return httpClient.post('/api/admin/categorias', categoria);
  },

  update(id, categoria) {
    return httpClient.put(`/api/admin/categorias/${id}`, categoria);
  },

  delete(id) {
    return httpClient.delete(`/api/admin/categorias/${id}`);
  },
};
