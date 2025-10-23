import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { apiService } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const ShoppingCart = ({ isOpen, onClose, cartUpdated, onCartUpdate }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  useEffect(() => {
    if (user && isOpen) {
      fetchCartItems();
    }
  }, [user, isOpen, cartUpdated]);

  const fetchCartItems = async () => {
    setLoading(true);
    try {
      const carritoData = await apiService.getCarrito();
      const newItems = Array.isArray(carritoData) ? carritoData : (carritoData?.items || []);
      setCartItems((prevItems) => {
        if (prevItems.length === 0) return newItems;
        const existingOrderMap = new Map();
        prevItems.forEach((item, index) => existingOrderMap.set(item.idProducto, index));
        const sortedNewItems = [...newItems].sort((a, b) => {
          const orderA = existingOrderMap.get(a.idProducto) ?? 999999;
          const orderB = existingOrderMap.get(b.idProducto) ?? 999999;
          return orderA - orderB;
        });
        return sortedNewItems;
      });
    } catch {
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productoId, newQuantity) => {
    if (newQuantity < 1) {
      await removeItem(productoId);
      return;
    }
    try {
      setCartItems((prev) =>
        prev.map((it) =>
          it.idProducto === productoId
            ? {
                ...it,
                cantidad: newQuantity,
                subtotal: (parseFloat(it.precioUnitario || it.precio || 0) * newQuantity).toFixed(2),
              }
            : it
        )
      );
      await apiService.eliminarDelCarrito(productoId);
      await apiService.agregarAlCarrito(productoId, newQuantity);
      if (onCartUpdate) await onCartUpdate();
    } catch (e) {
      console.error(e);
      await fetchCartItems();
      alert('Error al actualizar cantidad. Inténtalo de nuevo.');
    }
  };

  const removeItem = async (productoId) => {
    try {
      setCartItems((prev) => prev.filter((it) => it.idProducto !== productoId));
      await apiService.eliminarDelCarrito(productoId);
      if (onCartUpdate) await onCartUpdate();
    } catch (e) {
      console.error(e);
      await fetchCartItems();
    }
  };

  const total = cartItems.reduce((sum, it) => sum + parseFloat(it.subtotal || 0), 0);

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
            <div className="loading">Cargando...</div>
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
  cartUpdated: PropTypes.number,
  onCartUpdate: PropTypes.func,
};
