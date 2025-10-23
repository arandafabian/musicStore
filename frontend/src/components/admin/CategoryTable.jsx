import PropTypes from 'prop-types';

export default function CategoryTable({ items, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th></th></tr></thead>
      <tbody>
        {(items||[]).map(c => (
          <tr key={c.id}>
            <td>{c.id}</td>
            <td>{c.nombre}</td>
            <td>{c.descripcion}</td>
            <td className="actions">
              <button onClick={()=>onEdit?.(c)}>Editar</button>
              <button onClick={()=>onDelete?.(c)}>Borrar</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
CategoryTable.propTypes = { items: PropTypes.array, onEdit: PropTypes.func, onDelete: PropTypes.func };
