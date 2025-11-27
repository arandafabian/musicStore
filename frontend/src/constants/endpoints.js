// Endpoints de la API
export const API_ENDPOINTS = {
  // Autenticación
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/registrar',
    ME: '/api/auth/me',
  },

  // Productos
  PRODUCTOS: {
    BASE: '/api/productos',
    BY_ID: (id) => `/api/productos/${id}`,
    RESENAS: (id) => `/api/productos/${id}/resenas`,
    ADMIN_BASE: '/api/admin/productos',
    ADMIN_BY_ID: (id) => `/api/admin/productos/${id}`,
  },

  // Carrito
  CARRITO: {
    BASE: '/api/carrito',
    ITEMS: '/api/carrito/items',
    ITEM_BY_ID: (id) => `/api/carrito/items/${id}`,
  },

  // Pedidos
  PEDIDOS: {
    BASE: '/api/pedidos',
    BY_ID: (id) => `/api/pedidos/${id}`,
    ADMIN_BASE: '/api/admin/pedidos',
    ADMIN_BY_ID: (id) => `/api/admin/pedidos/${id}`,
  },

  // Categorías
  CATEGORIAS: {
    BASE: '/api/categorias',
    ADMIN_BASE: '/api/admin/categorias',
    ADMIN_BY_ID: (id) => `/api/admin/categorias/${id}`,
  },

  // Marcas
  MARCAS: {
    BASE: '/api/marcas',
    ADMIN_BASE: '/api/admin/marcas',
    ADMIN_BY_ID: (id) => `/api/admin/marcas/${id}`,
  },

  // Descuentos
  DESCUENTOS: {
    BASE: '/api/descuentos',
    ADMIN_BASE: '/api/admin/descuentos',
    ADMIN_BY_ID: (id) => `/api/admin/descuentos/${id}`,
  },

  // Usuario
  USUARIO: {
    PERFIL: '/api/usuarios/perfil',
    PASSWORD: '/api/usuarios/password',
    DIRECCIONES: '/api/usuarios/direcciones',
    DIRECCION_BY_ID: (id) => `/api/usuarios/direcciones/${id}`,
    METODOS_PAGO: '/api/usuarios/metodos-pago',
    METODO_PAGO_BY_ID: (id) => `/api/usuarios/metodos-pago/${id}`,
  },
};
