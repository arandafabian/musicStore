import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategorias, fetchMarcas } from '../store/slice/filtersSlice';

/**
 * Hook personalizado para manejar filtros con Redux
 * Carga automáticamente las categorías y marcas si no están en el store
 */
export const useFilters = () => {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.filters);

  useEffect(() => {
    // Solo cargar si aún no hay datos
    if (filters.categorias.length === 0) {
      dispatch(fetchCategorias());
    }
    if (filters.marcas.length === 0) {
      dispatch(fetchMarcas());
    }
  }, [dispatch, filters.categorias.length, filters.marcas.length]);

  return filters;
};
