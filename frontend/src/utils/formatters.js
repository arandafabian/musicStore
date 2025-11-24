// Utilidades de formateo

/**
 * Formatea un número como precio en pesos argentinos (USD)
 * @param {number} price - Precio a formatear
 * @returns {string} - Precio formateado
 */
export const formatPrice = (price) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price || 0));
};

/**
 * Formatea una fecha ISO a formato legible
 * @param {string} isoDate - Fecha en formato ISO
 * @returns {string} - Fecha formateada
 */
export const formatDate = (isoDate) => {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('es-AR', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  } catch {
    return isoDate;
  }
};

/**
 * Formatea solo la fecha (sin hora)
 * @param {string} isoDate - Fecha en formato ISO
 * @returns {string} - Fecha formateada
 */
export const formatDateOnly = (isoDate) => {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('es-AR', {
      dateStyle: 'medium'
    }).format(date);
  } catch {
    return isoDate;
  }
};

/**
 * Formatea un número con separadores de miles
 * @param {number} num - Número a formatear
 * @returns {string} - Número formateado
 */
export const formatNumber = (num) => {
  return new Intl.NumberFormat('es-AR').format(Number(num || 0));
};
