import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { pedidoService } from '../services';
import { formatPrice, formatDate } from '../utils';
import { Loader } from '../components/ui';

export default function PedidoConfirmacion() {
  const { id } = useParams();
  const { state } = useLocation();
  const pedidoState = state?.pedido; 

  const [pedido, setPedido] = useState(pedidoState || null);
  const [loading, setLoading] = useState(!pedidoState);
  const [error, setError] = useState('');


  useEffect(() => {
    (async () => {
      if (pedidoState) return; 
      try {
        setLoading(true);
        const fetched = await pedidoService.getById(id); 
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

  // Detectar si viene del checkout (state tiene pedido) o del historial (URL directa)
  const esDesdeCheckout = Boolean(pedidoState);

  const handleDescargarPedido = () => {
    if (!pedido) return;

    const contenido = `
╔════════════════════════════════════════╗
║       CONFIRMACIÓN DE PEDIDO          ║
╚════════════════════════════════════════╝

N° de Pedido: #${pedido.id}
Fecha: ${formatDate(pedido.fecha)}
Estado: ${pedido.estado}

────────────────────────────────────────
DATOS DE ENVÍO
────────────────────────────────────────
${[
  pedido?.direccionEnvio?.calle,
  pedido?.direccionEnvio?.numero,
  pedido?.direccionEnvio?.ciudad,
  pedido?.direccionEnvio?.cp ? `(CP: ${pedido.direccionEnvio.cp})` : null,
].filter(Boolean).join(' ')}

────────────────────────────────────────
MÉTODO DE PAGO
────────────────────────────────────────
${pedido?.metodoPago?.tipo || 'No especificado'}${pedido?.metodoPago?.proveedor ? ` - ${pedido.metodoPago.proveedor}` : ''}

────────────────────────────────────────
PRODUCTOS
────────────────────────────────────────
${items.map(it => `
• ${it.nombreProducto}
  Cantidad: ${it.cantidad}
  Subtotal: ${formatPrice(it.subtotal ?? (Number(it.precioUnitario) * Number(it.cantidad)))}
`).join('')}
────────────────────────────────────────
TOTAL: ${formatPrice(pedido.total)}
════════════════════════════════════════

¡Gracias por tu compra!
Si tenés dudas, escribinos con el N° de pedido #${pedido.id}
    `.trim();

    const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pedido-${pedido.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <Loader variant="pulse" size="lg" text="Cargando confirmación..." fullScreen />;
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
          <h2>{esDesdeCheckout ? '🎉 ¡Gracias por tu compra!' : '📦 Detalle del Pedido'}</h2>
          <p className="subtitle">
            {esDesdeCheckout 
              ? 'Tu pedido fue generado correctamente.' 
              : `Información completa del pedido #${pedido.id}`
            }
          </p>
        </div>

        <div className="panel-body grid-2">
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
              <Link to={esDesdeCheckout ? "/catalogo" : "/perfil"} className="btn btn-primary">
                {esDesdeCheckout ? 'Seguir comprando' : '← Volver a mi perfil'}
              </Link>
              <button className="btn btn-secondary" onClick={handleDescargarPedido}>
                📥 Descargar pedido
              </button>
            </div>
          </section>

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
            {esDesdeCheckout 
              ? `Te enviamos la confirmación a tu correo. Si tenés dudas, escribinos con el N° de pedido #${pedido.id}.`
              : `Para consultas sobre este pedido, escribinos indicando el N° de pedido #${pedido.id}.`
            }
          </p>
        </div>
      </div>
    </div>
  );
}
