import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../Header';
import { ShoppingCart } from '../ShoppingCart';
import { fetchCart, addToCart, openCart, closeCart } from '../../store/slice/cartSlice';

export function MainLayout() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { itemCount, isOpen } = useSelector((state) => state.cart);

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [user, dispatch]);

  const handleAddToCart = async (product) => {
    try {
      await dispatch(addToCart({ productId: product.id, quantity: 1 })).unwrap();
    } catch (error) {
      console.error('Error agregando al carrito:', error);
      alert('Error al agregar al carrito. Inténtalo de nuevo.');
    }
  };

  const contextValue = {
    onAddToCart: handleAddToCart,
  };

  return (
    <div className="app">
      <Header 
        onCartClick={() => dispatch(openCart())} 
        cartItemCount={itemCount} 
      />
      <main className="main-content">
        <Outlet context={contextValue} />
      </main>
      <ShoppingCart
        isOpen={isOpen}
        onClose={() => dispatch(closeCart())}
      />
    </div>
  );
}
