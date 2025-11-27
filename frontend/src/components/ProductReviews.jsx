import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { productoService } from '../services';
import { formatDate } from '../utils';
import { Loader, ErrorAlert, EmptyState } from './ui';

export const ProductReviews = ({ productoId }) => {
  const [resenas, setResenas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!productoId) return;

    const fetchResenas = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await productoService.getResenas(productoId);
        setResenas(data);
      } catch (err) {
        setError(err.message || 'Error al cargar las reseñas');
      } finally {
        setLoading(false);
      }
    };

    fetchResenas();
  }, [productoId]);

  if (loading) return <Loader />;
  if (error) return <ErrorAlert message={error} />;
  if (!resenas || resenas.length === 0) {
    return <EmptyState message="No hay reseñas para este producto" />;
  }

  // Calcular promedio de calificaciones
  const promedioCalificacion = resenas.length > 0
    ? (resenas.reduce((acc, r) => acc + r.calificacion, 0) / resenas.length).toFixed(1)
    : 0;

  return (
    <div className="product-reviews">
      <div className="reviews-header">
        <h3>Reseñas del producto</h3>
        <div className="reviews-summary">
          <div className="rating-average">
            <span className="rating-number">{promedioCalificacion}</span>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= Math.round(promedioCalificacion) ? 'star filled' : 'star'}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <span className="reviews-count">({resenas.length} reseñas)</span>
        </div>
      </div>

      <div className="reviews-list">
        {resenas.map((resena) => (
          <div key={resena.id} className="review-card">
            <div className="review-header">
              <div className="review-user">
                <span className="user-name">{resena.nombreUsuario}</span>
                <span className="review-date">{formatDate(resena.fecha)}</span>
              </div>
              <div className="review-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={star <= resena.calificacion ? 'star filled' : 'star'}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            {resena.comentario && (
              <p className="review-comment">{resena.comentario}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

ProductReviews.propTypes = {
  productoId: PropTypes.number.isRequired,
};
