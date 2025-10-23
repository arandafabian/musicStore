import PropTypes from 'prop-types';

const formatPrice = (price) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
    .format(Number(price || 0));

export default function ProductsTableAdmin({ items, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>ID</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Categoría</th><th>Marca</th><th></th>
        </tr>
      </thead>
      <tbody>
        {(items || []).map(p => (
          <tr key={p.id}>
            <td>{p.id}</td>
            <td>{p.nombre}</td>
            <td>{formatPrice(p.precio)}</td>
            <td>{p.stock ?? 0}</td>
            <td>{p.categoriaNombre || p.categoria?.nombre || '—'}</td>
            <td>{p.marcaNombre || p.marca?.nombre || '—'}</td>
            <td className="actions">
              <button onClick={()=>onEdit?.(p)}>Editar</button>
              <button onClick={()=>onDelete?.(p)}>Borrar</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

ProductsTableAdmin.propTypes = {
  items: PropTypes.array,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};
