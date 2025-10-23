const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4002';

class ApiService {
  request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return this._makeRequest(url, config);
  }

  publicRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };
    return this._makeRequest(url, config);
  }

  _makeRequest(url, config) {
    return fetch(url, config)
      .then(response => {
        if (!response.ok) {
          return response.json()
            .catch(() => ({}))
            .then(errorData => {
              let errorMessage;
              switch (response.status) {
                case 400: errorMessage = errorData.message || 'Datos inválidos. Verifica la información ingresada.'; break;
                case 401: errorMessage = errorData.message || 'Email o contraseña incorrectos.'; break;
                case 403: errorMessage = errorData.message || 'Acceso denegado.'; break;
                case 404: errorMessage = 'Endpoint no encontrado. Verifica la URL del backend.'; break;
                case 500: errorMessage = 'Error interno del servidor. Contacta al administrador.'; break;
                default: errorMessage = errorData.message || `Error ${response.status}: ${response.statusText}`;
              }
              throw new Error(errorMessage);
            });
        }
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return response.json();
        } else {
          return response.text().then(text => text || { success: true });
        }
      })
      .catch(error => {
        if (error.name === 'TypeError' && String(error.message).includes('fetch')) {
          throw new Error('No se pudo conectar al servidor. Verifica que el backend Spring Boot esté funcionando en el puerto 4002.');
        }
        console.error('API Request Error:', error);
        throw error;
      });
  }

  login(email, contrasena) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, contrasena }),
    }).then(data => {
      if (data.token) localStorage.setItem('token', data.token);
      return data;
    });
  }

  register(nombre, apellido, email, contrasena) {
    return this.request('/api/auth/registrar', {
      method: 'POST',
      body: JSON.stringify({ nombre, apellido, email, contrasena }),
    }).then(data => {
      if (data.token) localStorage.setItem('token', data.token);
      return data;
    });
  }

  logout() {
    localStorage.removeItem('token');
  }

  getStoredToken() {
    return localStorage.getItem('token');
  }

  getCurrentUser() {
    const token = this.getStoredToken();
    if (!token) return Promise.resolve(null);
    return this.request('/api/auth/me', { method: 'GET' })
      .then(userData => userData)
      .catch(() => { this.logout(); return null; });
  }

  getProductos(filtros = {}) {
    const params = new URLSearchParams();
    if (filtros.q) params.append('q', String(filtros.q));
    if (filtros.categoria !== undefined && filtros.categoria !== null) params.append('categoria', String(filtros.categoria));
    if (filtros.marca !== undefined && filtros.marca !== null) params.append('marca', String(filtros.marca));
    if (filtros.min !== undefined) params.append('min', String(filtros.min));
    if (filtros.max !== undefined) params.append('max', String(filtros.max));
    if (filtros.page !== undefined) params.append('page', String(filtros.page));
    if (filtros.size !== undefined) params.append('size', String(filtros.size));
    if (filtros.sort) params.append('sort', String(filtros.sort));
    const queryString = params.toString();
    const endpoint = queryString ? `/api/productos?${queryString}` : '/api/productos';
    return this.publicRequest(endpoint, { method: 'GET' });
  }

  getProducto(id) {
    return this.publicRequest(`/api/productos/${id}`, { method: 'GET' });
  }

  getCategorias() {
    return this.publicRequest('/api/categorias', { method: 'GET' });
  }

  getMarcas() {
    return this.publicRequest('/api/marcas', { method: 'GET' });
  }

  getCarrito() {
    return this.request('/api/carrito', { method: 'GET' });
  }

  agregarAlCarrito(idProducto, cantidad = 1) {
    return this.request('/api/carrito/items', {
      method: 'POST',
      body: JSON.stringify({ id_producto: idProducto, cantidad }),
    });
  }

  eliminarDelCarrito(idProducto) {
    return this.request(`/api/carrito/items/${idProducto}`, { method: 'DELETE' });
  }

  crearProducto({ nombre, descripcion, precio, stock, categoriaId, marcaId, imagenBase64 }) {
    return this.request('/api/admin/productos', {
      method: 'POST',
      body: JSON.stringify({ nombre, descripcion, precio, stock, categoriaId, marcaId, imagenBase64 }),
    });
  }

  actualizarProducto(id, { nombre, descripcion, precio, stock, categoriaId, marcaId, imagenBase64 }) {
    return this.request(`/api/admin/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ nombre, descripcion, precio, stock, categoriaId, marcaId, imagenBase64 }),
    });
  }

  eliminarProducto(id) {
    return this.request(`/api/admin/productos/${id}`, { method: 'DELETE' });
  }

  crearCategoria({ nombre, descripcion }) {
    return this.request('/api/admin/categorias', {
      method: 'POST',
      body: JSON.stringify({ nombre, descripcion }),
    });
  }

  actualizarCategoria(id, { nombre, descripcion }) {
    return this.request(`/api/admin/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ nombre, descripcion }),
    });
  }

  eliminarCategoria(id) {
    return this.request(`/api/admin/categorias/${id}`, { method: 'DELETE' });
  }

  crearMarca({ nombre, descripcion }) {
    return this.request('/api/admin/marcas', {
      method: 'POST',
      body: JSON.stringify({ nombre, descripcion }),
    });
  }

  actualizarMarca(id, { nombre, descripcion }) {
    return this.request(`/api/admin/marcas/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ nombre, descripcion }),
    });
  }

  eliminarMarca(id) {
    return this.request(`/api/admin/marcas/${id}`, { method: 'DELETE' });
  }

  getMisPedidos() {
    return this.request('/api/pedidos', { method: 'GET' });
  }

  getAdminPedidos() {
    return this.request('/api/admin/pedidos', { method: 'GET' });
  }

  getDescuentos() {
    return this.publicRequest('/api/descuentos', { method: 'GET' });
  }

  crearDescuento(payload) {
    return this.request('/api/admin/descuentos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  actualizarDescuento(id, payload) {
    return this.request(`/api/admin/descuentos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  eliminarDescuento(id) {
    return this.request(`/api/admin/descuentos/${id}`, { method: 'DELETE' });
  }

  getDireccionesEnvio() {
    return this.request('/api/usuarios/direcciones', { method: 'GET' });
  }

  getMetodosPago() {
    return this.request('/api/usuarios/metodos-pago', { method: 'GET' });
  }

  crearPedido({ idDireccionEnvio, idMetodoPago }) {
    return this.request('/api/pedidos', {
      method: 'POST',
      body: JSON.stringify({ idDireccionEnvio, idMetodoPago }),
    });
  }

  getDireccionesEnvio() {
    return this.request('/api/usuarios/direcciones', { method: 'GET' });
  }

  agregarDireccionEnvio(payload) {
    return this.request('/api/usuarios/direcciones', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  getMetodosPago() {
    return this.request('/api/usuarios/metodos-pago', { method: 'GET' });
  }

  agregarMetodoPago(payload) {
    return this.request('/api/usuarios/metodos-pago', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  getPedido(id) {
    return this.request(`/api/pedidos/${id}`, { method: 'GET' });
  }

  getAdminPedidoById(id) {
    return this.request(`/api/admin/pedidos/${id}`, { method: 'GET' });
  }
  getAdminPedidos(params) {

    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request(`/api/admin/pedidos${qs}`, { method: 'GET' });
  }


}

export const apiService = new ApiService();
