// Servicio de pedidos

import { httpClient } from '../utils/http-client';

export const pedidoService = {
  // Pedidos de usuario
  getMine() {
    return httpClient.get('/api/pedidos');
  },

  getById(id) {
    return httpClient.get(`/api/pedidos/${id}`);
  },

  create({ idDireccionEnvio, idMetodoPago }) {
    return httpClient.post('/api/pedidos', { idDireccionEnvio, idMetodoPago });
  },

  // Pedidos de admin
  admin: {
    getAll(params) {
      const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
      return httpClient.get(`/api/admin/pedidos${queryString}`);
    },

    getById(id) {
      return httpClient.get(`/api/admin/pedidos/${id}`);
    },
  },
};
