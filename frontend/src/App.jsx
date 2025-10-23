import { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './pages/Auth';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { ProductCatalog } from './pages/ProductCatalog';
import { ShoppingCart } from './components/ShoppingCart';
import AdminCatalogo from './pages/AdminCatalogo';
import AdminProductos from './pages/AdminProductos';
import AdminProductoNuevo from './pages/AdminProductoNuevo';
import AdminPedidos from './pages/AdminPedidos';
import AdminDescuentos from './pages/AdminDescuentos';
import Checkout from './pages/Checkout';
import PedidoConfirmacion from './pages/PedidoConfirmacion';
import AdminPedidoDetalle from './pages/AdminPedidoDetalle';
import { apiService } from './lib/api';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import './styles/main.scss';

/* ========= Helpers de Rol / Rutas Protegidas ========= */

// Acepta user.rol o user.roles[] para máxima compatibilidad
const hasAnyRole = (user, roles = []) => {
  if (!user) return false;
  if (user.rol && roles.includes(user.rol)) return true;
  if (Array.isArray(user.roles)) return user.roles.some(r => roles.includes(r));
  return false;
};

// Wrapper que exige rol; si no, redirige
function RequireRole({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!hasAnyRole(user, roles)) return <Navigate to="/" replace />;
  return <Outlet />;
}

/* =================== Layouts =================== */

// Layout inteligente que cambia según autenticación
function SmartLayout() {
  const { user } = useAuth();

  // Si hay usuario logueado, usa AppLayout con carrito
  if (user) return <AppLayout />;

  // Si no hay usuario, usa layout público sin carrito
  return (
    <div className="app">
      <Header onCartClick={() => { }} cartItemCount={0} />
      <main className="main-content">
        <Outlet context={{ onAddToCart: null }} />
      </main>
    </div>
  );
}

// Layout principal (con carrito)
function AppLayout() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [cartUpdated, setCartUpdated] = useState(0);
  const [carrito, setCarrito] = useState([]);
  const { user } = useAuth();

  // Definir updateCartCount primero
  const updateCartCount = useCallback(async () => {
    if (!user) {
      setCartItemCount(0);
      setCarrito([]);
      return;
    }
    try {
      const carritoData = await apiService.getCarrito();
      const items = carritoData?.items || [];
      const total = items.reduce((sum, item) => sum + (item.cantidad || 0), 0);
      setCartItemCount(total);
      setCarrito(items);
    } catch (error) {
      console.error('❌ Error actualizando contador del carrito:', error);
      setCartItemCount(0);
      setCarrito([]);
    }
  }, [user]);

  // Actualizar contador del carrito cuando el usuario cambia
  useEffect(() => {
    updateCartCount();
  }, [updateCartCount]);

  const handleAddToCart = async (product) => {
    try {
      await apiService.agregarAlCarrito(product.id, 1);
      setCartUpdated((prev) => prev + 1);
      await updateCartCount(); // Actualizar carrito y contador
    } catch (error) {
      console.error('❌ Error agregando al carrito:', error);
      alert('Error al agregar al carrito. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="app">
      <Header
        onCartClick={() => setIsCartOpen(true)}
        cartItemCount={cartItemCount}
      />
      <main className="main-content">
        {/* Outlet renderizará el componente de la ruta hija (ProductCatalog) */}
        <Outlet context={{
          onAddToCart: handleAddToCart,
          carrito: carrito,
          updateCartCount: updateCartCount
        }} />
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

// Layout para Admin (sin carrito)
function AdminLayout() {
  return (
    <div className="app">
      <Header onCartClick={() => { }} cartItemCount={0} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

/* =================== Rutas =================== */

function AppContent() {
  const { loading, user } = useAuth();

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <Routes>
      {/* Rutas públicas con layout inteligente */}
      <Route element={<SmartLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<ProductCatalog />} />
      </Route>

      <Route element={<RequireRole roles={['COMPRADOR', 'ADMIN']} />}>
        <Route element={<SmartLayout />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pedido/:id" element={<PedidoConfirmacion />} />
        </Route>
      </Route>

      <Route element={<RequireRole roles={['ADMIN']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/catalogo" element={<AdminCatalogo />} />
          <Route path="/admin/productos" element={<AdminProductos />} />
          <Route path="/admin/productos/nuevo" element={<AdminProductoNuevo />} />
          <Route path="/admin/pedidos" element={<AdminPedidos />} />
          <Route path="/admin/descuentos" element={<AdminDescuentos />} />
          <Route path="/admin/pedidos/:id" element={<AdminPedidoDetalle />} />
        </Route>
      </Route>

      {/* Ruta de login */}
      <Route path="/login" element={user ? <Navigate to="/" /> : <Auth />} />

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
