import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

function formatMoney(v) {
  if (v == null || isNaN(Number(v))) return '—';
  return `US$ ${Number(v).toLocaleString('es-AR', { minimumFractionDigits: 0 })}`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-AR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  });
}

export default function OrdersTableAdmin({ items = [], className = '' }) {
  return (
    <div className="table-responsive">
      <table className={`table table-hover ${className}`}>
        <thead>
          <tr>
            <th style={{ width: 80 }}>ID</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th style={{ width: 120 }}>Items</th>
            <th style={{ width: 140 }}>Total</th>
            <th style={{ width: 140 }}>Estado</th>
            <th style={{ width: 140 }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 && (
            <tr>
              <td colSpan={7} className="muted" style={{ textAlign: 'center', padding: '24px' }}>
                No hay pedidos.
              </td>
            </tr>
          )}

          {items.map((p) => {
            const id = p?.id ?? p?.pedidoId ?? '—';
            const fecha = p?.fecha ?? p?.fechaCreacion ?? p?.createdAt;
            const total = p?.total ?? p?.montoTotal ?? 0;
            const estado = p?.estado ?? p?.status ?? '—';
            const cliente = p?.usuario?.email || p?.emailUsuario || p?.cliente?.email || 
                            (p?.usuario?.nombre ? `${p.usuario.nombre} ${p.usuario.apellido || ''}` : null) ||
                            (p?.idUsuario ? `User #${p.idUsuario}` : '—');
            const itemsCount = Array.isArray(p?.items) ? p.items.reduce((n, it) => n + (it?.cantidad || 0), 0) : (p?.cantidadItems ?? '—');

            return (
              <tr key={id}>
                <td className="muted">#{id}</td>
                <td>{formatDate(fecha)}</td>
                <td>{cliente}</td>
                <td>{itemsCount}</td>
                <td><strong className="price">{formatMoney(total)}</strong></td>
                <td>
                  <span className={`badge ${estadoBadgeClass(estado)}`}>{estado}</span>
                </td>
                <td>
                  <div className="row-actions">
                    <Link
                      to={`/admin/pedidos/${id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Ver
                    </Link>
                  </div>
                </td>

              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function estadoBadgeClass(estado) {
  const e = String(estado || '').toUpperCase();
  if (e.includes('PEND')) return 'badge-warning';
  if (e.includes('PAG') || e.includes('CONF')) return 'badge-success';
  if (e.includes('CANC')) return 'badge-danger';
  if (e.includes('ENVI') || e.includes('PROCE')) return 'badge-info';
  return 'badge-neutral';
}

OrdersTableAdmin.propTypes = {
  items: PropTypes.array,
  className: PropTypes.string,
};
