import PropTypes from 'prop-types';

export default function ProductsTableAdmin({ items, onEdit, onDelete }) {
  if (!items?.length) {
    return <p className="muted">No hay productos registrados.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover">
        <thead>
          <tr>
            <th>ID</th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Marca</th>
            <th className="text-right">Precio</th>
            <th className="text-right">Stock</th>
            <th className="text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>
                <div className="product-info">
                  <strong className="product-name">{p.nombre}</strong>
                  {p.descripcion && (
                    <span className="product-desc">{p.descripcion}</span>
                  )}
                </div>
              </td>
              <td>{p.categoria?.nombre ?? p.categoriaNombre ?? '—'}</td>
              <td>{p.marca?.nombre ?? p.marcaNombre ?? '—'}</td>
              <td className="text-right">
                {p.precio
                  ? `US$ ${p.precio.toLocaleString('es-AR', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}`
                  : '—'}
              </td>
              <td className="text-right">
                {p.stock != null ? p.stock : '—'}
              </td>
              <td className="text-center table-actions">
                <button
                  className="btn btn-light btn-sm"
                  onClick={() => onEdit(p)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => onDelete(p)}
                >
                  Borrar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

ProductsTableAdmin.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number,
      nombre: PropTypes.string,
      descripcion: PropTypes.string,
      categoria: PropTypes.object,
      marca: PropTypes.object,
      categoriaNombre: PropTypes.string,
      marcaNombre: PropTypes.string,
      precio: PropTypes.number,
      stock: PropTypes.number,
    })
  ),
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
