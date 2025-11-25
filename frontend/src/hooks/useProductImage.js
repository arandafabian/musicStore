import { useMemo } from 'react';

/**
 * Hook para procesar imágenes de productos
 * Maneja diferentes formatos: base64, URLs, data URIs
 */
export const useProductImage = (imagen) => {
  return useMemo(() => {
    if (!imagen || typeof imagen !== 'string') return '/placeholder-product.png';

    const trimmed = imagen.trim();

    // Ya es una data URI o URL completa
    if (trimmed.startsWith('data:')) return trimmed;
    if (trimmed.startsWith('http') || trimmed.startsWith('/')) return trimmed;

    // Detectar si es base64 puro
    const base64Regex = /^[A-Za-z0-9+/=\s]+$/;
    if (base64Regex.test(trimmed) && trimmed.length > 100) {
      // Detectar tipo MIME por los primeros caracteres
      let mime = 'image/png';
      if (trimmed.startsWith('/9j')) mime = 'image/jpeg';
      else if (trimmed.startsWith('iVBOR')) mime = 'image/png';
      else if (trimmed.startsWith('R0lGOD')) mime = 'image/gif';
      else if (trimmed.startsWith('UklGR')) mime = 'image/webp';

      return `data:${mime};base64,${trimmed}`;
    }

    // Intentar decodificar URL encoding
    try {
      const decoded = decodeURIComponent(trimmed);
      if (decoded.startsWith('data:')) return decoded;
    } catch { }

    // Fallback a placeholder
    return '/placeholder-product.png';
  }, [imagen]);
};
