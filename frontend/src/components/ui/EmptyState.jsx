import PropTypes from 'prop-types';

export const EmptyState = ({ icon = '📭', message, action }) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <p className="empty-message">{message}</p>
      {action && (
        <div className="empty-action">
          {action}
        </div>
      )}
    </div>
  );
};

EmptyState.propTypes = {
  icon: PropTypes.string,
  message: PropTypes.string.isRequired,
  action: PropTypes.node,
};
