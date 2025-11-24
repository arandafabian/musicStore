// Utilidades de autorización

/**
 * Verifica si un usuario tiene al menos uno de los roles especificados
 * @param {Object} user - Usuario con roles
 * @param {Array<string>} roles - Roles permitidos
 * @returns {boolean}
 */
export const hasAnyRole = (user, roles = []) => {
  if (!user) return false;
  if (user.rol && roles.includes(user.rol)) return true;
  if (Array.isArray(user.roles)) return user.roles.some(r => roles.includes(r));
  return false;
};

/**
 * Verifica si un usuario tiene todos los roles especificados
 * @param {Object} user - Usuario con roles
 * @param {Array<string>} roles - Roles requeridos
 * @returns {boolean}
 */
export const hasAllRoles = (user, roles = []) => {
  if (!user) return false;
  const userRoles = user.roles || (user.rol ? [user.rol] : []);
  return roles.every(role => userRoles.includes(role));
};

/**
 * Verifica si un usuario es administrador
 * @param {Object} user - Usuario con roles
 * @returns {boolean}
 */
export const isAdmin = (user) => {
  return hasAnyRole(user, ['ADMIN']);
};
