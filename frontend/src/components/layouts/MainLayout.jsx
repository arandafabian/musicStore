import { useState, useEffect, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../Header';
import { ShoppingCart } from '../ShoppingCart';
import { carritoService } from '../../services';

export function MainLayout() {
  const { user } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [cartUpdated, setCartUpdated] = useState(0);
  const [carrito, setCarrito] = useState([]);

  const updateCartCount = useCallback(async () => {
    if (!user) {
      setCartItemCount(0);
      setCarrito([]);
      return;
    }

    try {
      const carritoData = await carritoService.get();
      const items = carritoData?.items || [];
      const total = items.reduce((sum, item) => sum + (item.cantidad || 0), 0);
      setCartItemCount(total);
      setCarrito(items);
    } catch (error) {
      console.error('Error actualizando carrito:', error);
      setCartItemCount(0);
      setCarrito([]);
    }
  }, [user]);

  useEffect(() => {
    updateCartCount();
  }, [updateCartCount]);

  const handleAddToCart = async (product) => {
    try {
      await carritoService.addItem(product.id, 1);
      setCartUpdated((prev) => prev + 1);
      await updateCartCount();
    } catch (error) {
      console.error('Error agregando al carrito:', error);
      alert('Error al agregar al carrito. Inténtalo de nuevo.');
    }
  };

  const contextValue = {
    onAddToCart: handleAddToCart,
    carrito,
    updateCartCount,
  };

  return (
    <div className="app">
      <Header onCartClick={() => setIsCartOpen(true)} cartItemCount={cartItemCount} />
      <main className="main-content">
        <Outlet context={contextValue} />
      </main>
      <ShoppingCart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartUpdated={cartUpdated}
        onCartUpdate={updateCartCount}
      />
    </div>
  );
}
