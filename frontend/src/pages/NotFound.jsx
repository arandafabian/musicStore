import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants';

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <div className="not-found-icon">🎸</div>
        <h1 className="not-found-title">404</h1>
        <h2 className="not-found-subtitle">Página no encontrada</h2>
        <p className="not-found-text">
          Lo sentimos, la página que buscas no existe o fue movida.
        </p>
        <div className="not-found-actions">
          <button 
            className="btn-primary" 
            onClick={() => navigate(ROUTES.HOME)}
          >
            🏠 Ir al inicio
          </button>
          <button 
            className="btn-secondary" 
            onClick={() => navigate(ROUTES.CATALOGO)}
          >
            🎵 Ver catálogo
          </button>
        </div>
      </div>
    </div>
  );
};
