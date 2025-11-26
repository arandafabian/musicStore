import { useMemo } from 'react';
import { ASSETS } from '../constants';

/**
 * Hook para procesar imágenes de productos
 * El backend envía base64 puro, solo necesitamos agregar el prefijo data URI
 */
export const useProductImage = (imagenBase64) => {
  return useMemo(() => {
    // Si no hay imagen, retornar placeholder
    if (!imagenBase64 || typeof imagenBase64 !== 'string' || !imagenBase64.trim()) {
      return ASSETS.IMAGES.PLACEHOLDER_PRODUCT;
    }

    const trimmed = imagenBase64.trim();

    // Si ya tiene el prefijo data URI, retornarla tal cual
    if (trimmed.startsWith('data:')) {
      return trimmed;
    }

    // El backend envía base64 puro, agregar prefijo data URI
    // Detectar tipo MIME por magic bytes del base64
    let mimeType = 'image/jpeg'; // Default a JPEG
    
    if (trimmed.startsWith('/9j/')) mimeType = 'image/jpeg';
    else if (trimmed.startsWith('iVBORw')) mimeType = 'image/png';
    else if (trimmed.startsWith('R0lGOD')) mimeType = 'image/gif';
    else if (trimmed.startsWith('UklGR')) mimeType = 'image/webp';

    return `data:${mimeType};base64,${trimmed}`;
  }, [imagenBase64]);
};
