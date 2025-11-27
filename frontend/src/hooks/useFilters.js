import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategorias, fetchMarcas } from '../store/slice/filtersSlice';

/**
 * Hook personalizado para manejar filtros con Redux
 * Carga automáticamente las categorías y marcas si no están en el store
 */
export const useFilters = () => {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.filters);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    // Solo cargar una vez, evitar re-renderizados múltiples
    if (!hasLoadedRef.current && !filters.loading) {
      hasLoadedRef.current = true;
      
      // Cargar categorías y marcas en paralelo solo si están vacías
      const promises = [];
      if (filters.categorias.length === 0) {
        promises.push(dispatch(fetchCategorias()));
      }
      if (filters.marcas.length === 0) {
        promises.push(dispatch(fetchMarcas()));
      }
      
      // Ejecutar las promesas (si hay alguna)
      if (promises.length > 0) {
        Promise.all(promises);
      }
    }
  }, []); // Solo ejecutar una vez al montar

  return filters;
};
