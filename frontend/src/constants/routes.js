// Rutas de la aplicación
export const ROUTES = {
  HOME: '/',
  CATALOGO: '/catalogo',
  LOGIN: '/login',
  CHECKOUT: '/checkout',
  PERFIL: '/perfil',
  PEDIDO: (id) => `/pedido/${id}`,
  
  // Admin
  ADMIN: {
    CATALOGO: '/admin/catalogo',
    PRODUCTOS: '/admin/productos',
    PRODUCTOS_NUEVO: '/admin/productos/nuevo',
    PEDIDOS: '/admin/pedidos',
    PEDIDO_DETALLE: (id) => `/admin/pedidos/${id}`,
    DESCUENTOS: '/admin/descuentos',
  },
};
