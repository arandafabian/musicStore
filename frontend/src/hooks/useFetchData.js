import { useState, useEffect, useCallback } from 'react';

/**
 * Hook genérico para manejar el patrón fetch de datos
 * Maneja estados de loading, error y data automáticamente
 * 
 * @param {Function} fetchFunction - Función async que retorna los datos
 * @param {Array} dependencies - Dependencias para re-ejecutar el fetch
 * @param {Object} options - Opciones: { initialData, skip }
 */
export const useFetchData = (fetchFunction, dependencies = [], options = {}) => {
  const { initialData = null, skip = false } = options;
  
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (skip) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFunction();
      setData(result);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, skip]);

  useEffect(() => {
    fetchData();
  }, [fetchData, ...dependencies]);

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  const reset = useCallback(() => {
    setData(initialData);
    setError(null);
    setLoading(false);
  }, [initialData]);

  return {
    data,
    loading,
    error,
    refetch,
    reset,
    setData,
  };
};
