import { useSelector, useDispatch } from 'react-redux';
import { togglePreviewMode, setPreviewMode } from '../store/slice/uiSlice';

/**
 * Hook personalizado para el estado de UI
 * Maneja el modo preview del admin y otros estados de UI
 */
export const useUI = () => {
  const dispatch = useDispatch();
  const { isPreviewMode } = useSelector((state) => state.ui);

  const togglePreview = () => {
    dispatch(togglePreviewMode());
  };

  const setPreview = (value) => {
    dispatch(setPreviewMode(value));
  };

  return {
    isPreviewMode,
    togglePreview,
    setPreview,
  };
};
