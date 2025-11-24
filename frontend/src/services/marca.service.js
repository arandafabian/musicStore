// Servicio de marcas

import { httpClient } from '../utils/http-client';

export const marcaService = {
  getAll() {
    return httpClient.get('/api/marcas');
  },

  create(marca) {
    return httpClient.post('/api/admin/marcas', marca);
  },

  update(id, marca) {
    return httpClient.put(`/api/admin/marcas/${id}`, marca);
  },

  delete(id) {
    return httpClient.delete(`/api/admin/marcas/${id}`);
  },
};
