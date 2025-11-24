// utils/jwt.js

/**
 * Decodifica un token JWT y retorna el payload
 * @param {string} token - Token JWT a decodificar
 * @returns {Object} Payload del token
 */
export function decodeJwt(token) {
  try {
    const [, payload] = token.split('.');
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch (error) {
    console.error('Error decodificando JWT:', error);
    return null;
  }
}

/**
 * Verifica si un token JWT ha expirado
 * @param {string} token - Token JWT a verificar
 * @returns {boolean} true si el token ha expirado o es inválido
 */
export function isTokenExpired(token) {
  if (!token) return true;

  const payload = decodeJwt(token);
  if (!payload || !payload.exp) return true;

  // exp viene en segundos, Date.now() en milisegundos
  const now = Date.now() / 1000;
  return payload.exp < now;
}

/**
 * Obtiene el tiempo restante hasta la expiración del token (en segundos)
 * @param {string} token - Token JWT
 * @returns {number} Segundos hasta expiración, o 0 si ya expiró
 */
export function getTokenTimeToExpire(token) {
  if (!token) return 0;

  const payload = decodeJwt(token);
  if (!payload || !payload.exp) return 0;

  const now = Date.now() / 1000;
  const remaining = payload.exp - now;
  return remaining > 0 ? remaining : 0;
}
