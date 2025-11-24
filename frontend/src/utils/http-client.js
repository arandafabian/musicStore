// Cliente HTTP simplificado con manejo de errores y autenticación

import { storage } from './storage';
import { isTokenExpired } from './jwt';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4002';

// Mapeo de mensajes de error por código HTTP
const ERROR_MESSAGES = {
  400: 'Datos inválidos. Verifica la información.',
  401: 'Email o contraseña incorrectos.',
  403: 'Acceso denegado.',
  404: 'Recurso no encontrado.',
  500: 'Error del servidor. Intenta más tarde.',
};

class HttpClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  _getHeaders(customHeaders = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };

    // Obtener token y validar expiración
    const token = storage.getToken();
    if (token) {
      // Si el token está expirado, eliminarlo y no enviarlo
      if (isTokenExpired(token)) {
        console.warn('Token expirado, removiendo del storage');
        storage.removeToken();
        // Disparar evento para que Redux maneje el logout
        window.dispatchEvent(new CustomEvent('auth:token-expired'));
      } else {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: this._getHeaders(options.headers),
    };

    try {
      const response = await fetch(url, config);

      // Manejo de errores HTTP
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.message || ERROR_MESSAGES[response.status] || `Error ${response.status}`;
        
        const error = new Error(message);
        error.status = response.status;
        error.data = errorData;
        throw error;
      }

      // Parseo de respuesta
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        return await response.json();
      }
      
      return await response.text() || { success: true };
      
    } catch (error) {
      // Error de red (servidor caído, sin internet, etc)
      if (error.name === 'TypeError') {
        throw new Error('No se pudo conectar al servidor. Verifica tu conexión.');
      }
      throw error;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const httpClient = new HttpClient();
