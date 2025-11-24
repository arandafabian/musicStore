// Servicio de descuentos

import { httpClient } from '../utils/http-client';

export const descuentoService = {
  getAll() {
    return httpClient.get('/api/descuentos');
  },

  create(descuento) {
    return httpClient.post('/api/admin/descuentos', descuento);
  },

  update(id, descuento) {
    return httpClient.put(`/api/admin/descuentos/${id}`, descuento);
  },

  delete(id) {
    return httpClient.delete(`/api/admin/descuentos/${id}`);
  },
};
