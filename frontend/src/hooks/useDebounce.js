import { useState, useEffect } from 'react';

/**
 * Hook para debounce (retrasar ejecución)
 * Útil para búsquedas en tiempo real, evitando requests excesivos
 * 
 * @param {any} value - Valor a debounce
 * @param {number} delay - Delay en milisegundos (default: 500ms)
 * @returns {any} - Valor debounced
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Configurar timeout para actualizar el valor después del delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: cancelar el timeout si el valor cambia antes del delay
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};
