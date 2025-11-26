import PropTypes from 'prop-types';

export const ErrorAlert = ({ message, onRetry, onClose }) => {
  return (
    <div className="alert error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
      <span>{message}</span>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {onRetry && (
          <button onClick={onRetry} className="btn btn-secondary btn-sm">
            Reintentar
          </button>
        )}
        {onClose && (
          <button 
            onClick={onClose} 
            className="btn btn-sm"
            style={{ 
              background: 'transparent', 
              border: 'none', 
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: '0 0.5rem',
              lineHeight: 1
            }}
            aria-label="Cerrar"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

ErrorAlert.propTypes = {
  message: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
  onClose: PropTypes.func,
};
