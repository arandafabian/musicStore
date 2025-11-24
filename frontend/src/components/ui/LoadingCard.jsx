import PropTypes from 'prop-types';

export const LoadingCard = ({ message = 'Cargando...', height = 'h-56' }) => {
  return (
    <div className={`skeleton-card ${height}`}>
      {message && <span className="sr-only">{message}</span>}
    </div>
  );
};

LoadingCard.propTypes = {
  message: PropTypes.string,
  height: PropTypes.string,
};
