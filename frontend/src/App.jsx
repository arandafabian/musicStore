import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PublicLayout } from './components/layouts/PublicLayout';
import { MainLayout } from './components/layouts/MainLayout';
import { AdminLayout } from './components/layouts/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ROLES, ROUTES } from './constants';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import { ProductCatalog } from './pages/ProductCatalog';
import Checkout from './pages/Checkout';
import PedidoConfirmacion from './pages/PedidoConfirmacion';
import AdminCatalogo from './pages/AdminCatalogo';
import AdminProductos from './pages/AdminProductos';
import AdminProductoNuevo from './pages/AdminProductoNuevo';
import AdminPedidos from './pages/AdminPedidos';
import AdminPedidoDetalle from './pages/AdminPedidoDetalle';
import AdminDescuentos from './pages/AdminDescuentos';
import './styles/main.scss';

function AppContent() {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        <p>Cargando...</p>
      </div>
    );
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

      {/* Redirección para rutas no encontradas */}
      <Route path="*" element={<Navigate to="/" replace />} />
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
