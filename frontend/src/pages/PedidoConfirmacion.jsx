import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { apiService } from '../lib/api';

export default function PedidoConfirmacion() {
  const { id } = useParams();
  const { state } = useLocation();
  const pedidoState = state?.pedido; // viene desde navigate(..., { state: { pedido } })

  const [pedido, setPedido] = useState(pedidoState || null);
  const [loading, setLoading] = useState(!pedidoState);
  const [error, setError] = useState('');

  // formateadores
  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  const formatDate = (iso) => {
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat('es-AR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(d);
    } catch {
      return iso;
    }
  };

  // Si refrescan la página o entran directo: traemos el pedido por id
  useEffect(() => {
    (async () => {
      if (pedidoState) return; // ya lo tenemos
      try {
        setLoading(true);
        const fetched = await apiService.getPedido(id); // implementa GET /api/pedidos/{id}
        setPedido(fetched);
      } catch (e) {
        console.error(e);
        setError('No pudimos cargar los datos del pedido.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, pedidoState]);

  const items = useMemo(() => Array.isArray(pedido?.detalles) ? pedido.detalles : [], [pedido]);

  if (loading) {
    return (
      <div className="page-container">
        <h2>Pedido confirmado</h2>
        <div className="loading">Cargando…</div>
      </div>
    );
  }

  if (error || !pedido) {
    return (
      <div className="page-container">
        <h2>Pedido confirmado</h2>
        <div className="error-message">{error || 'No se encontró el pedido.'}</div>
        <div className="mt-2">
          <Link to="/catalogo" className="btn btn-primary">Volver al catálogo</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container pedido-confirmacion">
      <div className="panel success-panel">
        <div className="panel-head">
          <h2>🎉 ¡Gracias por tu compra!</h2>
          <p className="subtitle">Tu pedido fue generado correctamente.</p>
        </div>

        <div className="panel-body grid-2">
          {/* Resumen principal */}
          <section className="box">
            <h3>Resumen del pedido</h3>
            <div className="kv">
              <span className="k">N° de pedido</span>
              <span className="v">#{pedido.id}</span>
            </div>
            <div className="kv">
              <span className="k">Fecha</span>
              <span className="v">{formatDate(pedido.fecha)}</span>
            </div>
            <div className="kv">
              <span className="k">Estado</span>
              <span className="v"><span className="badge">{pedido.estado}</span></span>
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

            <h4>Pago</h4>
            <p className="muted">
              {pedido?.metodoPago?.tipo}
              {pedido?.metodoPago?.proveedor ? ` — ${pedido.metodoPago.proveedor}` : ''}
            </p>

            <div className="divider" />

            <div className="total-line">
              <span>Total</span>
              <strong>{formatPrice(pedido.total)}</strong>
            </div>

            <div className="actions mt-3">
              <button className="btn btn-secondary" onClick={() => window.print()}>
                Imprimir / Guardar PDF
              </button>
              <Link to="/catalogo" className="btn btn-primary">Seguir comprando</Link>
            </div>
          </section>

          {/* Items */}
          <section className="box">
            <h3>Productos</h3>
            <ul className="summary-items">
              {items.map((it, idx) => (
                <li key={idx} className="summary-item">
                  <div className="summary-line">
                    <span className="summary-name">{it.nombreProducto}</span>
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
        </div>

        <div className="panel-foot">
          <p className="hint">
            Te enviamos la confirmación a tu correo. Si tenés dudas, escribinos con el N° de pedido <strong>#{pedido.id}</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
