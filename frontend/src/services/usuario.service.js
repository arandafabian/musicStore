import { httpClient } from '../utils/http-client';

export const usuarioService = {
  // Direcciones de envío
  direcciones: {
    getAll() {
      return httpClient.get('/api/usuarios/direcciones');
    },

    create(direccion) {
      return httpClient.post('/api/usuarios/direcciones', direccion);
    },
  },

  // Perfil
  getPerfil() {
    return httpClient.get('/api/usuarios/perfil');
  },

  actualizarPerfil(datos) {
    return httpClient.put('/api/usuarios/perfil', datos);
  },

  cambiarContrasena(actual, nueva) {
    return httpClient.post('/api/usuarios/password', { actual, nueva });
  },

  // Métodos de pago
  MetodosDePago: {
    getAll() {
      return httpClient.get('/api/usuarios/metodos-pago');
    },

    create(metodo) {
      return httpClient.post('/api/usuarios/metodos-pago', metodo);
    },
  },
};
