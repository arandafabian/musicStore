import PropTypes from 'prop-types';

export default function BrandTable({ items, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th></th></tr></thead>
      <tbody>
        {(items||[]).map(m => (
          <tr key={m.id}>
            <td>{m.id}</td>
            <td>{m.nombre}</td>
            <td>{m.descripcion}</td>
            <td className="actions">
              <button onClick={()=>onEdit?.(m)}>Editar</button>
              <button onClick={()=>onDelete?.(m)}>Borrar</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
BrandTable.propTypes = { items: PropTypes.array, onEdit: PropTypes.func, onDelete: PropTypes.func };
