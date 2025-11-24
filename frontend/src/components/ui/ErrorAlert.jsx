import PropTypes from 'prop-types';

export const ErrorAlert = ({ message, onRetry }) => {
  return (
    <div className="alert error">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-secondary btn-sm">
          Reintentar
        </button>
      )}
    </div>
  );
};

ErrorAlert.propTypes = {
  message: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
};
