import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { productoService } from '../services';
import { formatDate } from '../utils';
import { Loader, ErrorAlert, EmptyState } from './ui';
import { useAuth } from '../hooks';

export const ProductReviews = ({ productoId }) => {
  const [resenas, setResenas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ calificacion: 5, comentario: '' });
  const [submitting, setSubmitting] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();

  const canReview = isAuthenticated && !isAdmin;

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

  const handleSubmitResena = async (e) => {
    e.preventDefault();
    
    if (!formData.comentario.trim()) {
      setError('Por favor escribe un comentario');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      const nuevaResena = await productoService.crearResena(productoId, {
        idProducto: productoId,
        calificacion: formData.calificacion,
        comentario: formData.comentario.trim()
      });
      
      setResenas([nuevaResena, ...resenas]);
      setFormData({ calificacion: 5, comentario: '' });
      setShowForm(false);
    } catch (err) {
      setError(err.message || 'Error al enviar la reseña');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (error && resenas.length === 0) return <ErrorAlert message={error} />;

  // Calcular promedio de calificaciones
  const promedioCalificacion = resenas.length > 0
    ? (resenas.reduce((acc, r) => acc + r.calificacion, 0) / resenas.length).toFixed(1)
    : 0;

  return (
    <div className="product-reviews">
      {error && <ErrorAlert message={error} />}
      
      {/* Botón para agregar reseña */}
      {canReview && !showForm && (
        <div className="add-review-section">
          <button 
            className="btn-add-review"
            onClick={() => setShowForm(true)}
          >
            ✍️ Escribir una reseña
          </button>
        </div>
      )}

      {/* Formulario para agregar reseña */}
      {canReview && showForm && (
        <form className="review-form" onSubmit={handleSubmitResena}>
          <h4>Escribe tu reseña</h4>
          
          <div className="form-group">
            <label>Calificación:</label>
            <div className="star-selector">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-button ${star <= formData.calificacion ? 'filled' : ''}`}
                  onClick={() => setFormData({ ...formData, calificacion: star })}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="comentario">Comentario:</label>
            <textarea
              id="comentario"
              rows="4"
              placeholder="Comparte tu experiencia con este producto..."
              value={formData.comentario}
              onChange={(e) => setFormData({ ...formData, comentario: e.target.value })}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-cancel"
              onClick={() => {
                setShowForm(false);
                setFormData({ calificacion: 5, comentario: '' });
                setError('');
              }}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-submit"
              disabled={submitting}
            >
              {submitting ? 'Enviando...' : 'Publicar reseña'}
            </button>
          </div>
        </form>
      )}

      {resenas.length === 0 ? (
        <EmptyState 
          message={
            !isAuthenticated 
              ? "Inicia sesión para ser el primero en agregar una reseña" 
              : canReview 
                ? "Sé el primero en agregar una reseña" 
                : "No hay reseñas aún"
          } 
        />
      ) : (
        <>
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
        </>
      )}
    </div>
  );
};

ProductReviews.propTypes = {
  productoId: PropTypes.number.isRequired,
};
