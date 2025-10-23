import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiService } from '../lib/api';

export default function AdminPedidoDetalle() {
    const { id } = useParams();
    const [pedido, setPedido] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const formatPrice = (price) =>
        new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD' })
            .format(Number(price || 0));

    const formatDate = (iso) => {
        try {
            const d = new Date(iso);
            return new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
        } catch { return iso; }
    };

    const items = useMemo(() => Array.isArray(pedido?.detalles) ? pedido.detalles : [], [pedido]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError('');
                // const data = await apiService.getAdminPedidoById(id);
                const data = await apiService.getPedido(id);
                setPedido(data);
            } catch (e) {
                console.error(e);
                setError(e?.message || 'No se pudo cargar el pedido.');
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    if (loading) {
        return (
            <div className="admin-wrapper">
                <div className="skeleton-card h-56" />
            </div>
        );
    }

    if (error || !pedido) {
        return (
            <div className="admin-wrapper">
                <div className="alert error">{error || 'Pedido no encontrado'}</div>
                <Link className="btn btn-secondary mt-2" to="/admin/pedidos">Volver</Link>
            </div>
        );
    }

    return (
        <div className="admin-wrapper">
            <div className="admin-pedido-detalle">
                <header className="admin-header">
                    <div>
                        <h2 className="title">Pedido #{pedido.id}</h2>
                        <p className="muted">
                            Estado:{' '}
                            <span className={`badge ${estadoBadgeClass(pedido.estado)}`}>
                                {pedido.estado}
                            </span>
                        </p>
                    </div>
                    <div className="actions">
                        <Link className="btn btn-secondary" to="/admin/pedidos">Volver</Link>
                        <button className="btn btn-primary" onClick={() => window.print()}>
                            Imprimir
                        </button>
                    </div>
                </header>

                <section className="grid-2">
                    {/* Resumen / Cliente / Envío / Pago */}
                    <section className="box">
                        <h3>Resumen</h3>
                        <div className="kv">
                            <span className="k">Fecha</span>
                            <span className="v">{formatDate(pedido.fecha)}</span>
                        </div>
                        <div className="kv">
                            <span className="k">Total</span>
                            <span className="v"><strong>{formatPrice(pedido.total)}</strong></span>
                        </div>

                        <div className="divider" />

                        <h4>Cliente</h4>
                        <div className="kv">
                            <span className="k">Usuario ID</span>
                            <span className="v">{pedido?.usuario?.id ?? '-'}</span>
                        </div>
                        <div className="kv">
                            <span className="k">Email</span>
                            <span className="v">{pedido?.usuario?.email ?? '-'}</span>
                        </div>

                        <div className="divider" />

                        <h4>Envío</h4>
                        <p className="muted">
                            {[
                                pedido?.direccionEnvio?.calle,
                                pedido?.direccionEnvio?.numero,
                                pedido?.direccionEnvio?.ciudad,
                                pedido?.direccionEnvio?.cp ? `(${pedido.direccionEnvio.cp})` : null,
                            ].filter(Boolean).join(' ')}
                        </p>

                        <h4 className="mt-3">Pago</h4>
                        <p className="muted">
                            {pedido?.metodoPago?.tipo}
                            {pedido?.metodoPago?.proveedor ? ` — ${pedido.metodoPago.proveedor}` : ''}
                        </p>
                    </section>

                    {/* Ítems */}
                    <section className="box">
                        <h3>Ítems</h3>
                        <ul className="summary-items">
                            {items.map((it, i) => (
                                <li key={i} className="summary-item">
                                    <div className="summary-line">
                                        <span className="summary-name">
                                            {it.nombreProducto ?? it.producto?.nombre ?? `Producto #${it.idProducto ?? '-'}`}
                                        </span>
                                        <span className="summary-qty">x{it.cantidad}</span>
                                    </div>
                                    <div className="summary-line">
                                        <span className="summary-price">
                                            {formatPrice(it.subtotal ?? (Number(it.precioUnitario) * Number(it.cantidad)))}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                </section>
            </div>
        </div>
    );
}

/* Helpers */
function estadoBadgeClass(estado) {
    const e = String(estado || '').toUpperCase();
    if (e.includes('PEND')) return 'badge-warning';
    if (e.includes('PAG') || e.includes('CONF')) return 'badge-success';
    if (e.includes('CANC')) return 'badge-danger';
    if (e.includes('ENVI') || e.includes('PROCE')) return 'badge-info';
    return 'badge-neutral';
}
