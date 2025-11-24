// Roles de usuario en el sistema
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  COMPRADOR: 'COMPRADOR',
  VENDEDOR: 'VENDEDOR',
};

// Arrays de roles para verificación
export const ROLES = {
  ADMIN_ONLY: [USER_ROLES.ADMIN],
  BUYER_AND_ADMIN: [USER_ROLES.COMPRADOR, USER_ROLES.ADMIN],
  ALL: [USER_ROLES.ADMIN, USER_ROLES.COMPRADOR, USER_ROLES.VENDEDOR],
};
