import { useMemo } from 'react';

/**
 * Hook para calcular información de descuentos de productos
 * Retorna precio final, porcentaje de descuento, y etiquetas
 */
export const useProductDiscount = (producto) => {
  return useMemo(() => {
    const parsePrice = (price) => {
      if (price == null) return 0;
      if (typeof price === 'number') return price;
      if (typeof price === 'object' && price.parsedValue != null) {
        return Number(price.parsedValue);
      }
      return Number(price);
    };

    const basePrice = parsePrice(producto?.precio);

    // Si no hay precio final, no hay descuento
    if (producto?.precioFinal == null) {
      return {
        hasDiscount: false,
        basePrice,
        finalPrice: basePrice,
        discount: 0,
        percentOff: null,
        label: null,
        name: null,
      };
    }

    const finalPrice = parsePrice(producto.precioFinal);
    const difference = basePrice - finalPrice;
    const percent = basePrice > 0 ? Math.round((difference / basePrice) * 100) : 0;

    // Verificar que haya una diferencia real (más de 1 centavo)
    const hasRealDiscount = finalPrice < basePrice && difference > 0.01;

    return {
      hasDiscount: hasRealDiscount,
      basePrice,
      finalPrice,
      discount: difference,
      percentOff: hasRealDiscount && percent > 0 ? percent : null,
      label: hasRealDiscount && percent > 0 
        ? `-${percent}%` 
        : producto?.descuentoNombre || 'Oferta',
      name: producto?.descuentoNombre || null,
    };
  }, [producto]);
};
