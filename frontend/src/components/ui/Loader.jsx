import PropTypes from 'prop-types';

/**
 * Componente Loader reutilizable con diferentes variantes y tamaños
 */
export const Loader = ({ 
  size = 'md', 
  variant = 'spinner', 
  text = '', 
  fullScreen = false,
  overlay = false 
}) => {
  const sizeClasses = {
    sm: 'loader-sm',
    md: 'loader-md',
    lg: 'loader-lg',
    xl: 'loader-xl'
  };

  const loaderContent = (
    <div className={`loader-content ${sizeClasses[size]}`}>
      {variant === 'spinner' && (
        <div className="spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
      )}
      
      {variant === 'dots' && (
        <div className="dots-loader">
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>
      )}
      
      {variant === 'pulse' && (
        <div className="pulse-loader">
          <div className="pulse-circle"></div>
        </div>
      )}
      
      {variant === 'bars' && (
        <div className="bars-loader">
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      )}

      {text && <p className="loader-text">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="loader-fullscreen">
        {loaderContent}
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="loader-overlay">
        {loaderContent}
      </div>
    );
  }

  return <div className="loader-wrapper">{loaderContent}</div>;
};

Loader.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  variant: PropTypes.oneOf(['spinner', 'dots', 'pulse', 'bars']),
  text: PropTypes.string,
  fullScreen: PropTypes.bool,
  overlay: PropTypes.bool,
};

export default Loader;
