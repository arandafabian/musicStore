import { httpClient } from '../utils/http-client';
import { API_ENDPOINTS } from '../constants';

export const pedidoService = {
  // Pedidos de usuario
  getMine() {
    return httpClient.get('/api/pedidos');
  },

  getById(id) {
    return httpClient.get(API_ENDPOINTS.PEDIDOS.BY_ID(id));
  },

  create({ idDireccionEnvio, idMetodoPago }) {
    return httpClient.post(API_ENDPOINTS.PEDIDOS.BASE, {
      id_direccion_envio: idDireccionEnvio,
      id_metodo_pago: idMetodoPago
    });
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
