import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { pedidoService } from '../services';
import { formatPrice, formatDate } from '../utils';
import { Loader } from '../components/ui';
import { ROUTES } from '../constants';

export default function AdminPedidoDetalle() {
    const { id } = useParams();
    const [pedido, setPedido] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const items = useMemo(() => {
        if (!pedido) return [];
        if (Array.isArray(pedido.detalles)) return pedido.detalles;
        if (Array.isArray(pedido.items)) return pedido.items;
        return [];
    }, [pedido]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError('');
                const fetched = await pedidoService.getById(id);
                setPedido(fetched);
            } catch (e) {
                console.error(e);
                setError(e?.message || 'No se pudo cargar el pedido.');
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    if (loading) {
        return <Loader variant="bars" size="lg" text="Cargando detalles del pedido..." fullScreen />;
    }

    if (error || !pedido) {
        return (
            <div className="admin-wrapper">
                <div className="alert error">{error || 'Pedido no encontrado'}</div>
                <Link className="btn btn-secondary mt-2" to={ROUTES.ADMIN.PEDIDOS}>Volver</Link>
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
                        <Link className="btn btn-secondary" to={ROUTES.ADMIN.PEDIDOS}>Volver</Link>
                        <button className="btn btn-primary" onClick={() => window.print()}>
                            Imprimir
                        </button>
                    </div>
                </header>

                <section className="grid-2">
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
                            <span className="v">{pedido?.usuarioId ?? pedido?.usuario?.id ?? pedido?.idUsuario ?? '-'}</span>
                        </div>
                        <div className="kv">
                            <span className="k">Nombre</span>
                            <span className="v">
                                {pedido?.usuarioNombre && pedido?.usuarioApellido 
                                    ? `${pedido.usuarioNombre} ${pedido.usuarioApellido}`
                                    : pedido?.usuario?.nombre 
                                    ? `${pedido.usuario.nombre} ${pedido.usuario.apellido || ''}`
                                    : '-'}
                            </span>
                        </div>
                        <div className="kv">
                            <span className="k">Email</span>
                            <span className="v">{pedido?.usuarioEmail ?? pedido?.usuario?.email ?? pedido?.emailUsuario ?? pedido?.cliente?.email ?? '-'}</span>
                        </div>

                        <div className="divider" />

                        <h4>Envío</h4>
                        <p className="muted">
                            {[
                                pedido?.direccionEnvio?.calle,
                                pedido?.direccionEnvio?.numero,
                                pedido?.direccionEnvio?.ciudad,
                                pedido?.direccionEnvio?.cp ? `(${pedido.direccionEnvio.cp})` : null,
                            ].filter(Boolean).join(' ') || 'Información de envío no disponible'}
                        </p>

                        <h4 className="mt-3">Pago</h4>
                        <p className="muted">
                            {pedido?.metodoPago?.tipo ?? 'Método de pago no especificado'}
                            {pedido?.metodoPago?.proveedor ? ` — ${pedido.metodoPago.proveedor}` : ''}
                        </p>
                    </section>

                    <section className="box">
                        <h3>Productos</h3>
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

function estadoBadgeClass(estado) {
    const e = String(estado || '').toUpperCase();
    if (e.includes('PEND')) return 'badge-warning';
    if (e.includes('PAG') || e.includes('CONF')) return 'badge-success';
    if (e.includes('CANC')) return 'badge-danger';
    if (e.includes('ENVI') || e.includes('PROCE')) return 'badge-info';
    return 'badge-neutral';
}
