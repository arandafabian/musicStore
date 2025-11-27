import { httpClient } from '../utils/http-client';
import { API_ENDPOINTS } from '../constants';

export const usuarioService = {
  // Direcciones de envío
  direcciones: {
    getAll() {
      return httpClient.get(API_ENDPOINTS.USUARIO.DIRECCIONES);
    },

    create(direccion) {
      return httpClient.post(API_ENDPOINTS.USUARIO.DIRECCIONES, direccion);
    },
  },

  // Perfil
  getPerfil() {
    return httpClient.get(API_ENDPOINTS.USUARIO.PERFIL);
  },

  actualizarPerfil(datos) {
    return httpClient.put(API_ENDPOINTS.USUARIO.PERFIL, datos);
  },

  cambiarContrasena(actual, nueva) {
    return httpClient.post(API_ENDPOINTS.USUARIO.PASSWORD, { actual, nueva });
  },

  // Métodos de pago
  MetodosDePago: {
    getAll() {
      return httpClient.get(API_ENDPOINTS.USUARIO.METODOS_PAGO);
    },

    create(metodo) {
      return httpClient.post(API_ENDPOINTS.USUARIO.METODOS_PAGO, metodo);
    },
  },
};
