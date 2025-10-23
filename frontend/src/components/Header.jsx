import { useAuth } from '../contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';

const hasAnyRole = (user, roles = []) => {
  if (!user) return false;
  if (user.rol && roles.includes(user.rol)) return true;
  if (Array.isArray(user.roles)) return user.roles.some(r => roles.includes(r));
  return false;
};

export const Header = ({ onCartClick = () => {}, cartItemCount = 0 }) => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const isAdmin = hasAnyRole(user, ['ADMIN']);
  const inAdmin = location.pathname.startsWith('/admin');

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">MusicStore</Link>

        <nav className="nav">
          {/* Navegación siempre visible */}
          <Link to="/" className="nav-link">Inicio</Link>
          <Link to="/catalogo" className="nav-link">Catálogo</Link>

          {/* Links de Admin sólo si tiene rol */}
          {isAdmin && (
            <>
              <Link to="/admin/catalogo" className="nav-link">Admin Catálogo</Link>
              <Link to="/admin/productos" className="nav-link">Admin Productos</Link>
              <Link to="/admin/pedidos" className="nav-link">Admin Pedidos</Link>
              <Link to="/admin/descuentos" className="nav-link">Admin Descuentos</Link>
            </>
          )}

          {user ? (
            <>
              <span className="user-email">{user.email}</span>

              {/* Oculto el carrito dentro del área /admin */}
              {!inAdmin && (
                <button className="cart-btn" onClick={onCartClick}>
                  Carrito {cartItemCount > 0 && `(${cartItemCount})`}
                </button>
              )}

              <button className="btn-logout" onClick={handleSignOut}>
                Cerrar Sesión
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-login">
              Iniciar Sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

Header.propTypes = {
  onCartClick: PropTypes.func,
  cartItemCount: PropTypes.number,
};
