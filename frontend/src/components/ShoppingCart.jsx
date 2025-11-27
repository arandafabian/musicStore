import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils';
import { Loader } from './ui';
import { useAuth, useCart, useProductImage } from '../hooks';
import { 
  fetchCart, 
  updateCartItemQuantity,
  updateItemQuantityLocal
} from '../store/slice/cartSlice';
import { ROUTES, ASSETS } from '../constants';
import { useUI } from '../hooks';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const imageSrc = useProductImage(item.imagenBase64 || item.imagen);

  return (
    <div className="cart-item">
      <div className="cart-item-image-container">
        <img
          src={imageSrc}
          alt={item.nombreProducto || 'Producto'}
          className="cart-item-image"
          onError={(e) => { e.target.src = ASSETS.IMAGES.PLACEHOLDER_PRODUCT; }}
        />
      </div>
      <div className="cart-item-info">
        <div className="cart-item-details">
          <h4 className="cart-item-name">{item.nombreProducto || 'Producto'}</h4>
          <p className="cart-item-price">
            {item.precioFinal && item.precioFinal < item.precio ? (
              <>
                <span style={{ color: '#10b981', fontWeight: 'bold' }}>{formatPrice(item.precioFinal)}</span>
                {' '}
                <span style={{ textDecoration: 'line-through', color: '#9ca3af', fontSize: '0.875rem' }}>
                  {formatPrice(item.precio)}
                </span>
              </>
            ) : (
              formatPrice(item.precio || 0)
            )}
          </p>
          <p className="cart-item-subtotal">Subtotal: {formatPrice(item.subtotal || 0)}</p>
        </div>
        <div className="cart-item-controls">
          <div className="quantity-controls">
            <button
              className="quantity-btn quantity-btn-minus"
              onClick={() => onUpdateQuantity(item.idProducto, (item.cantidad || 1) - 1)}
              aria-label="Disminuir cantidad"
            >−</button>
            <span className="quantity-display">{item.cantidad}</span>
            <button
              className="quantity-btn quantity-btn-plus"
              onClick={() => onUpdateQuantity(item.idProducto, (item.cantidad || 1) + 1)}
              aria-label="Aumentar cantidad"
            >+</button>
          </div>
          <button
            className="remove-btn"
            onClick={() => onRemove(item.idProducto)}
            aria-label="Eliminar producto"
          >🗑️ Eliminar</button>
        </div>
      </div>
    </div>
  );
};

CartItem.propTypes = {
  item: PropTypes.shape({
    idProducto: PropTypes.number,
    nombreProducto: PropTypes.string,
    precio: PropTypes.number,
    subtotal: PropTypes.number,
    cantidad: PropTypes.number,
    imagenBase64: PropTypes.string,
  }).isRequired,
  onUpdateQuantity: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
};

export const ShoppingCart = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { user, isAdmin } = useAuth();
  const { isPreviewMode } = useUI();
  const { items: cartItems, loading, total, removeProduct } = useCart();
  const navigate = useNavigate();

  // Cargar carrito cuando se abra el sidebar (solo usuarios normales)
  useEffect(() => {
    if (user && isOpen && !(isAdmin && isPreviewMode)) {
      dispatch(fetchCart());
    }
  }, [isOpen, user, isAdmin, isPreviewMode, dispatch]);

  const updateQuantity = async (productoId, newQuantity) => {
    try {
      // Admin en preview mode: actualización local
      if (isAdmin && isPreviewMode) {
        dispatch(updateItemQuantityLocal({ productId: productoId, newQuantity }));
        return;
      }
      
      // Usuario normal: actualización con backend
      await dispatch(updateCartItemQuantity({ productId: productoId, newQuantity })).unwrap();
    } catch (error) {
      console.error('Error actualizando cantidad:', error);
      alert('Error al actualizar cantidad. Inténtalo de nuevo.');
    }
  };

  const removeItem = async (productoId) => {
    await removeProduct(productoId);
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
                  <CartItem 
                    key={item.idProducto} 
                    item={item} 
                    onUpdateQuantity={updateQuantity} 
                    onRemove={removeItem} 
                  />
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
                    navigate(ROUTES.CHECKOUT);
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
