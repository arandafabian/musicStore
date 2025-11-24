// Roles de usuario en el sistema
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  COMPRADOR: 'COMPRADOR',
  VENDEDOR: 'VENDEDOR',
};

// Arrays de roles para verificación
export const ROLES = {
  SOLO_ADMIN: [USER_ROLES.ADMIN],
  COMPRADOR_O_ADMIN: [USER_ROLES.COMPRADOR, USER_ROLES.ADMIN],
  ALL: [USER_ROLES.ADMIN, USER_ROLES.COMPRADOR, USER_ROLES.VENDEDOR],
};
