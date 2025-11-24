import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Header } from '../Header';
import { ShoppingCart } from '../ShoppingCart';
import { fetchCart, openCart, closeCart } from '../../store/slice/cartSlice';
import { useAuth, useCart } from '../../hooks';

export function MainLayout() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { cartCount, isOpen, addProduct } = useCart();

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [user, dispatch]);

  const handleAddToCart = async (product) => {
    await addProduct(product.id, 1);
  };

  const contextValue = {
    onAddToCart: handleAddToCart,
  };

  return (
    <div className="app">
      <Header 
        onCartClick={() => dispatch(openCart())} 
        cartItemCount={cartCount} 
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
