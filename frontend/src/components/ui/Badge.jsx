import PropTypes from 'prop-types';

export const Badge = ({ children, variant = 'default' }) => {
  return (
    <span className={`badge badge-${variant}`}>
      {children}
    </span>
  );
};

Badge.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['default', 'success', 'danger', 'warning', 'neutral']),
};
