import { useSelector, useDispatch } from 'react-redux';
import { addToCart, removeFromCart, addItemLocal, removeItemLocal } from '../store/slice/cartSlice';
import { useAuth } from './useAuth';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants';
import { productoService } from '../services';

/**
 * Hook personalizado para operaciones del carrito
 * Centraliza la lógica de agregar/quitar productos y verificaciones
 */
export const useCart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error, isOpen, total } = useSelector((state) => state.cart);
  const { isPreviewMode } = useSelector((state) => state.ui);
  const { user, isAuthenticated, isAdmin } = useAuth();

  const cartCount = Array.isArray(items) ? items.length : 0;

  const isInCart = (productId) => {
    return Array.isArray(items) && items.some(
      (item) => item.id === productId || item.idProducto === productId
    );
  };

  const addProduct = async (productId, quantity = 1) => {
    // Verificar si es admin sin modo preview
    if (isAdmin && !isPreviewMode) {
      alert('Los administradores no pueden comprar productos. Activa el "Modo Vista de Cliente" desde el menú Admin para probar la experiencia de compra.');
      return false;
    }

    // Verificar autenticación
    if (!isAuthenticated) {
      const shouldLogin = window.confirm(
        '¡Necesitas iniciar sesión para agregar productos al carrito!\n\n¿Quieres ir a la página de login?'
      );
      if (shouldLogin) navigate(ROUTES.LOGIN);
      return false;
    }

    try {
      // Admin en preview mode: carrito local (sin backend)
      if (isAdmin && isPreviewMode) {
        const product = await productoService.getById(productId);
        dispatch(addItemLocal({ product, quantity }));
        return true;
      }
      
      // Usuario normal: carrito con backend
      await dispatch(addToCart({ productId, quantity })).unwrap();
      return true;
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
      alert('Error al agregar al carrito. Inténtalo de nuevo.');
      return false;
    }
  };

  const removeProduct = async (productId) => {
    try {
      const cartItem = items.find(
        (item) => item.id === productId || item.idProducto === productId
      );
      const productIdToRemove = cartItem?.idProducto || productId;
      
      // Admin en preview mode: carrito local
      if (isAdmin && isPreviewMode) {
        dispatch(removeItemLocal(productIdToRemove));
        return true;
      }
      
      // Usuario normal: carrito con backend
      await dispatch(removeFromCart(productIdToRemove)).unwrap();
      return true;
    } catch (error) {
      console.error('Error al quitar del carrito:', error);
      alert('Error al quitar del carrito. Inténtalo de nuevo.');
      return false;
    }
  };

  const toggleProduct = async (productId, quantity = 1) => {
    if (isInCart(productId)) {
      return await removeProduct(productId);
    } else {
      return await addProduct(productId, quantity);
    }
  };

  return {
    items,
    loading,
    error,
    isOpen,
    total,
    cartCount,
    isInCart,
    addProduct,
    removeProduct,
    toggleProduct,
  };
};
