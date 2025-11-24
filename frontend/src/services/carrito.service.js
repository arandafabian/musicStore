// Servicio de carrito

import { httpClient } from '../utils/http-client';

export const carritoService = {
  get() {
    return httpClient.get('/api/carrito');
  },

  addItem(idProducto, cantidad = 1) {
    return httpClient.post('/api/carrito/items', { 
      id_producto: idProducto, 
      cantidad 
    });
  },

  removeItem(idProducto) {
    return httpClient.delete(`/api/carrito/items/${idProducto}`);
  },
};
