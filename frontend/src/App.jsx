import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { checkAuth } from './store/slice/authSlice';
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
import { UserProfile } from './pages/UserProfile';
import { Loader } from './components/ui';
import { useAuth } from './hooks';
import './styles/main.scss';

function AppContent() {
  const dispatch = useDispatch();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    // Verificar autenticación solo una vez al montar
    dispatch(checkAuth());

    // Escuchar evento de token expirado
    const handleTokenExpired = () => {
      console.warn('Token expirado detectado por http-client');
      // Hacer logout usando el hook
      logout();
      // Redirigir al login si no está en página pública
      if (window.location.pathname !== ROUTES.LOGIN && window.location.pathname !== ROUTES.HOME && window.location.pathname !== ROUTES.CATALOGO) {
        window.location.href = ROUTES.LOGIN;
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
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.CATALOGO} element={<ProductCatalog />} />
      </Route>

      {/* Rutas protegidas para compradores */}
      <Route element={<ProtectedRoute roles={ROLES.COMPRADOR_O_ADMIN} />}>
        <Route element={<MainLayout />}>
          <Route path={ROUTES.CHECKOUT} element={<Checkout />} />
          <Route path="/pedido/:id" element={<PedidoConfirmacion />} />
          <Route path={ROUTES.PERFIL} element={<UserProfile />} />
        </Route>
      </Route>

      {/* Rutas protegidas para administradores */}
      <Route element={<ProtectedRoute roles={ROLES.SOLO_ADMIN} />}>
        <Route element={<AdminLayout />}>
          <Route path={ROUTES.ADMIN.CATALOGO} element={<AdminCatalogo />} />
          <Route path={ROUTES.ADMIN.PRODUCTOS} element={<AdminProductos />} />
          <Route path={ROUTES.ADMIN.PRODUCTOS_NUEVO} element={<AdminProductoNuevo />} />
          <Route path={ROUTES.ADMIN.PEDIDOS} element={<AdminPedidos />} />
          <Route path="/admin/pedidos/:id" element={<AdminPedidoDetalle />} />
          <Route path={ROUTES.ADMIN.DESCUENTOS} element={<AdminDescuentos />} />
        </Route>
      </Route>

      {/* Ruta de autenticación */}
      <Route element={<PublicLayout />}>
        <Route path={ROUTES.LOGIN} element={user ? <Navigate to={ROUTES.HOME} replace /> : <Auth />} />
      </Route>

      {/* Página 404 para rutas no encontradas */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return <AppContent />;
}

export default App;
