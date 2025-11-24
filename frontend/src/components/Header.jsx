import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../store/slice/authSlice';
import { resetCart } from '../store/slice/cartSlice';
import { togglePreviewMode } from '../store/slice/uiSlice';
import { Link, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { ROLES } from '../constants';
import { hasAnyRole } from '../utils';

export const Header = ({ onCartClick = () => {}, cartItemCount = 0 }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { isPreviewMode } = useSelector((state) => state.ui);
  const location = useLocation();
  const isAdmin = hasAnyRole(user, ROLES.SOLO_ADMIN);
  const inAdmin = location.pathname.startsWith('/admin');
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const adminMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (adminMenuRef.current && !adminMenuRef.current.contains(event.target)) {
        setAdminMenuOpen(false);
      }
    };

    if (adminMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [adminMenuOpen]);

  const handleSignOut = async () => {
    await dispatch(signOut());
    dispatch(resetCart());
  };

  const handleTogglePreview = () => {
    dispatch(togglePreviewMode());
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          MusicStore
          {isAdmin && isPreviewMode && <span className="preview-badge">Vista Cliente</span>}
        </Link>

        <nav className="nav">
          <Link to="/" className="nav-link">Inicio</Link>
          <Link to="/catalogo" className="nav-link">Catálogo</Link>

          {isAdmin && (
            <div className="dropdown" ref={adminMenuRef}>
              <button 
                className="nav-link dropdown-toggle" 
                onClick={() => setAdminMenuOpen(!adminMenuOpen)}
              >
                Admin ▾
              </button>
              {adminMenuOpen && (
                <div className="dropdown-menu">
                  <Link 
                    to="/admin/catalogo" 
                    className="dropdown-item"
                    onClick={() => setAdminMenuOpen(false)}
                  >
                    📂 Filtros
                  </Link>
                  <Link 
                    to="/admin/productos" 
                    className="dropdown-item"
                    onClick={() => setAdminMenuOpen(false)}
                  >
                    📦 Productos
                  </Link>
                  <Link 
                    to="/admin/pedidos" 
                    className="dropdown-item"
                    onClick={() => setAdminMenuOpen(false)}
                  >
                    📋 Pedidos
                  </Link>
                  <Link 
                    to="/admin/descuentos" 
                    className="dropdown-item"
                    onClick={() => setAdminMenuOpen(false)}
                  >
                    🏷️ Descuentos
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button 
                    className="dropdown-item preview-toggle"
                    onClick={() => {
                      handleTogglePreview();
                      setAdminMenuOpen(false);
                    }}
                  >
                    {isPreviewMode ? '👨‍💼 Volver a Admin' : '👤 Vista de Cliente'}
                  </button>
                </div>
              )}
            </div>
          )}

          {user ? (
            <>
              <span className="user-email">{user.email}</span>

              {/* Mostrar carrito solo si: no es admin O (es admin Y está en preview Y no está en ruta /admin) */}
              {(!isAdmin || (isAdmin && isPreviewMode && !inAdmin)) && (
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
