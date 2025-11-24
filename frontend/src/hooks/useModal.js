import { useState, useCallback } from 'react';

/**
 * Hook para manejar el estado de modales
 * Simplifica abrir/cerrar/toggle de modales y diálogos
 * 
 * @param {boolean} initialState - Estado inicial (default: false)
 * @returns {Object} - { isOpen, open, close, toggle, setIsOpen }
 */
export const useModal = (initialState = false) => {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return {
    isOpen,
    open,
    close,
    toggle,
    setIsOpen,
  };
};
