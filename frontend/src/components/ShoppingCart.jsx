import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils';
import { Loader } from './ui';
import { 
  fetchCart, 
  updateCartItemQuantity, 
  removeFromCart 
} from '../store/slice/cartSlice';

export const ShoppingCart = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { items: cartItems, loading, total } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Solo refetch cuando se abre el carrito, no al montar
  useEffect(() => {
    if (user && isOpen && cartItems.length === 0) {
      dispatch(fetchCart());
    }
  }, [isOpen, user, dispatch]);

  const updateQuantity = async (productoId, newQuantity) => {
    try {
      await dispatch(updateCartItemQuantity({ productId: productoId, newQuantity })).unwrap();
    } catch (error) {
      console.error('Error actualizando cantidad:', error);
      alert('Error al actualizar cantidad. Inténtalo de nuevo.');
    }
  };

  const removeItem = async (productoId) => {
    try {
      await dispatch(removeFromCart(productoId)).unwrap();
    } catch (error) {
      console.error('Error eliminando producto:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-sidebar" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h2>Carrito de Compras</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="cart-content">
          {loading ? (
            <Loader variant="dots" size="md" text="Cargando carrito..." />
          ) : cartItems.length === 0 ? (
            <div className="empty-cart">Tu carrito está vacío</div>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map((item) => (
                  <div key={item.idProducto} className="cart-item">
                    <div className="cart-item-image-container">
                      <img
                        src="/placeholder-product.png"
                        alt={item.nombreProducto || 'Producto'}
                        className="cart-item-image"
                        onError={(e) => { e.target.src = '/placeholder-product.png'; }}
                      />
                    </div>
                    <div className="cart-item-info">
                      <div className="cart-item-details">
                        <h4 className="cart-item-name">{item.nombreProducto || 'Producto'}</h4>
                        <p className="cart-item-price">{formatPrice(item.precio || 0)}</p>
                        <p className="cart-item-subtotal">Subtotal: {formatPrice(item.subtotal || 0)}</p>
                      </div>
                      <div className="cart-item-controls">
                        <div className="quantity-controls">
                          <button
                            className="quantity-btn quantity-btn-minus"
                            onClick={() => updateQuantity(item.idProducto, (item.cantidad || 1) - 1)}
                            aria-label="Disminuir cantidad"
                          >−</button>
                          <span className="quantity-display">{item.cantidad}</span>
                          <button
                            className="quantity-btn quantity-btn-plus"
                            onClick={() => updateQuantity(item.idProducto, (item.cantidad || 1) + 1)}
                            aria-label="Aumentar cantidad"
                          >+</button>
                        </div>
                        <button
                          className="remove-btn"
                          onClick={() => removeItem(item.idProducto)}
                          aria-label="Eliminar producto"
                        >🗑️ Eliminar</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-summary">
                  <div className="cart-items-count">
                    {cartItems.length} {cartItems.length === 1 ? 'producto' : 'productos'}
                  </div>
                  <div className="cart-total">
                    <span className="total-label">Total:</span>
                    <span className="total-amount">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  className="btn-checkout"
                  disabled={cartItems.length === 0}
                  onClick={() => {
                    onClose();
                    navigate('/checkout');
                  }}
                >
                  💳 Comprar
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

ShoppingCart.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
