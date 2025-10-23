import PropTypes from 'prop-types';

export default function BrandTable({ items, onEdit, onDelete, className = '' }) {
  return (
    <div className="table-responsive">
      <table className={`table table-striped table-sm ${className}`}>
        <thead>
          <tr>
            <th style={{width: 72}}>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th className="text-right" style={{width: 210}}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {items?.map((it) => (
            <tr key={it.id}>
              <td>{it.id}</td>
              <td><strong>{it.nombre}</strong></td>
              <td className="muted">{it.descripcion || '—'}</td>
              <td className="text-right table-actions">
                <button className="btn btn-secondary" onClick={() => onEdit(it)}>Editar</button>
                <button className="btn btn-danger" onClick={() => onDelete(it)}>Borrar</button>
              </td>
            </tr>
          ))}
          {!items?.length && (
            <tr><td colSpan="4" className="muted text-center">Sin marcas aún.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

BrandTable.propTypes = {
  items: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  className: PropTypes.string,
};
