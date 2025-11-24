// Servicio de usuario (direcciones y métodos de pago)

import { httpClient } from '../utils/http-client';

export const usuarioService = {
  // Direcciones de envío
  addresses: {
    getAll() {
      return httpClient.get('/api/usuarios/direcciones');
    },

    create(direccion) {
      return httpClient.post('/api/usuarios/direcciones', direccion);
    },
  },

  // Métodos de pago
  paymentMethods: {
    getAll() {
      return httpClient.get('/api/usuarios/metodos-pago');
    },

    create(metodo) {
      return httpClient.post('/api/usuarios/metodos-pago', metodo);
    },
  },
};
