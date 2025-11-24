import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth, signOut } from './store/slice/authSlice';
import { resetCart } from './store/slice/cartSlice';
import { PublicLayout } from './components/layouts/PublicLayout';
import { MainLayout } from './components/layouts/MainLayout';
import { AdminLayout } from './components/layouts/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ROLES, ROUTES } from './constants';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import { ProductCatalog } from './pages/ProductCatalog';
import { NotFound } from './pages/NotFound';
import Checkout from './pages/Checkout';
import PedidoConfirmacion from './pages/PedidoConfirmacion';
import AdminCatalogo from './pages/AdminCatalogo';
import AdminProductos from './pages/AdminProductos';
import AdminProductoNuevo from './pages/AdminProductoNuevo';
import AdminPedidos from './pages/AdminPedidos';
import AdminPedidoDetalle from './pages/AdminPedidoDetalle';
import AdminDescuentos from './pages/AdminDescuentos';
import { Loader } from './components/ui';
import './styles/main.scss';

function AppContent() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    // Verificar autenticación solo una vez al montar
    dispatch(checkAuth());

    // Escuchar evento de token expirado
    const handleTokenExpired = () => {
      console.warn('Token expirado detectado por http-client');
      // Hacer logout en Redux y limpiar carrito
      dispatch(signOut());
      dispatch(resetCart());
      // Redirigir al login si no está en página pública
      if (window.location.pathname !== '/login' && window.location.pathname !== '/' && window.location.pathname !== '/catalogo') {
        window.location.href = '/login';
      }
    };

    window.addEventListener('auth:token-expired', handleTokenExpired);

    return () => {
      window.removeEventListener('auth:token-expired', handleTokenExpired);
    };
  }, [dispatch]);

  if (loading) {
    return <Loader variant="spinner" size="xl" text="Inicializando aplicación..." fullScreen />;
  }

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route element={user ? <MainLayout /> : <PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<ProductCatalog />} />
      </Route>

      {/* Rutas protegidas para compradores */}
      <Route element={<ProtectedRoute roles={ROLES.COMPRADOR_O_ADMIN} />}>
        <Route element={<MainLayout />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pedido/:id" element={<PedidoConfirmacion />} />
        </Route>
      </Route>

      {/* Rutas protegidas para administradores */}
      <Route element={<ProtectedRoute roles={ROLES.SOLO_ADMIN} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/catalogo" element={<AdminCatalogo />} />
          <Route path="/admin/productos" element={<AdminProductos />} />
          <Route path="/admin/productos/nuevo" element={<AdminProductoNuevo />} />
          <Route path="/admin/pedidos" element={<AdminPedidos />} />
          <Route path="/admin/pedidos/:id" element={<AdminPedidoDetalle />} />
          <Route path="/admin/descuentos" element={<AdminDescuentos />} />
        </Route>
      </Route>

      {/* Ruta de autenticación */}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Auth />} />

      {/* Página 404 para rutas no encontradas */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return <AppContent />;
}

export default App;
