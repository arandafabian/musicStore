import PropTypes from 'prop-types';

export const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <header className="admin-header">
      <div>
        <h2 className="title">{title}</h2>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && (
        <div className="admin-actions">
          {actions}
        </div>
      )}
    </header>
  );
};

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  actions: PropTypes.node,
};
