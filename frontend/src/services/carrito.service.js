// Servicio de carrito

import { httpClient } from '../utils/http-client';
import { API_ENDPOINTS } from '../constants';

export const carritoService = {
  get() {
    return httpClient.get(API_ENDPOINTS.CARRITO.BASE);
  },

  addItem(idProducto, cantidad = 1) {
    return httpClient.post(API_ENDPOINTS.CARRITO.ITEMS, { 
      id_producto: idProducto, 
      cantidad 
    });
  },

  removeItem(idProducto) {
    return httpClient.delete(API_ENDPOINTS.CARRITO.ITEM_BY_ID(idProducto));
  },
};
