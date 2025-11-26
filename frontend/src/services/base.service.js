import { httpClient } from '../utils/http-client';

/**
 * Factory para crear servicios CRUD genéricos
 * Reduce duplicación en servicios simples (categoría, marca, descuento)
 * 
 * @param {string} resource - Nombre del recurso (ej: 'categorias', 'marcas', 'descuentos')
 * @returns Objeto con métodos CRUD
 */
export const createCRUDService = (resource) => ({
  getAll() {
    return httpClient.get(`/api/${resource}`);
  },

  create(data) {
    return httpClient.post(`/api/admin/${resource}`, data);
  },

  update(id, data) {
    return httpClient.put(`/api/admin/${resource}/${id}`, data);
  },

  delete(id) {
    return httpClient.delete(`/api/admin/${resource}/${id}`);
  },
});
