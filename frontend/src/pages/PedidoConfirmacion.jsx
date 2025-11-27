import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { pedidoService } from '../services';
import { formatPrice, formatDate } from '../utils';
import { Loader } from '../components/ui';
import { jsPDF } from 'jspdf';
import { ROUTES } from '../constants';

export default function PedidoConfirmacion() {
  const { id } = useParams();
  const { state } = useLocation();
  const pedidoState = state?.pedido; 
  const isDummy = state?.isDummy || pedidoState?.isDummy;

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

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPos = 20;

    // Configuración de fuentes y colores
    const primaryColor = [79, 70, 229]; // indigo-600
    const secondaryColor = [107, 114, 128]; // gray-500
    const lineHeight = 7;

    // Título principal
    doc.setFontSize(24);
    doc.setTextColor(...primaryColor);
    doc.text('CONFIRMACIÓN DE PEDIDO', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Línea decorativa
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Información del pedido
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, 'bold');
    doc.text(`N° de Pedido: #${pedido.id}`, margin, yPos);
    yPos += lineHeight;

    doc.setFont(undefined, 'normal');
    doc.text(`Fecha: ${formatDate(pedido.fecha)}`, margin, yPos);
    yPos += lineHeight;

    doc.text(`Estado: ${pedido.estado}`, margin, yPos);
    yPos += lineHeight + 5;

    // Sección: Datos de envío
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('DATOS DE ENVÍO', margin, yPos);
    yPos += lineHeight;

    doc.setDrawColor(...secondaryColor);
    doc.setLineWidth(0.3);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 5;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...secondaryColor);
    const direccion = [
      pedido?.direccionEnvio?.calle,
      pedido?.direccionEnvio?.numero,
      pedido?.direccionEnvio?.ciudad,
      pedido?.direccionEnvio?.cp ? `CP: ${pedido.direccionEnvio.cp}` : null,
    ].filter(Boolean).join(' ');
    doc.text(direccion, margin, yPos);
    yPos += lineHeight + 5;

    // Sección: Método de pago
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('MÉTODO DE PAGO', margin, yPos);
    yPos += lineHeight;

    doc.setDrawColor(...secondaryColor);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 5;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...secondaryColor);
    const metodoPago = `${pedido?.metodoPago?.tipo || 'No especificado'}${
      pedido?.metodoPago?.proveedor ? ` - ${pedido.metodoPago.proveedor}` : ''
    }`;
    doc.text(metodoPago, margin, yPos);
    yPos += lineHeight + 5;

    // Sección: Productos
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('PRODUCTOS', margin, yPos);
    yPos += lineHeight;

    doc.setDrawColor(...secondaryColor);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 5;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);

    items.forEach((item, index) => {
      // Verificar si necesitamos una nueva página
      if (yPos > 260) {
        doc.addPage();
        yPos = 20;
      }

      const subtotal = item.subtotal ?? (Number(item.precioUnitario) * Number(item.cantidad));
      
      doc.setFont(undefined, 'bold');
      doc.text(`${index + 1}. ${item.nombreProducto}`, margin, yPos);
      yPos += lineHeight - 1;

      doc.setFont(undefined, 'normal');
      doc.setTextColor(...secondaryColor);
      doc.text(`   Cantidad: ${item.cantidad}`, margin, yPos);
      doc.text(`Subtotal: ${formatPrice(subtotal)}`, pageWidth - margin - 40, yPos);
      yPos += lineHeight + 2;
      doc.setTextColor(0, 0, 0);
    });

    yPos += 5;

    // Total
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 7;

    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('TOTAL:', margin, yPos);
    doc.setTextColor(...primaryColor);
    doc.text(formatPrice(pedido.total), pageWidth - margin, yPos, { align: 'right' });
    yPos += 15;

    // Pie de página
    doc.setFontSize(9);
    doc.setFont(undefined, 'italic');
    doc.setTextColor(...secondaryColor);
    const footerText = esDesdeCheckout 
      ? '¡Gracias por tu compra! Te enviamos la confirmación a tu correo.'
      : `Para consultas, indicá el N° de pedido #${pedido.id}`;
    doc.text(footerText, pageWidth / 2, yPos, { align: 'center' });

    // Guardar PDF
    doc.save(`pedido-${pedido.id}.pdf`);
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
          <Link to={ROUTES.CATALOGO} className="btn btn-primary">Volver al catálogo</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container pedido-confirmacion">
      {isDummy && (
        <div className="alert alert-warning" style={{ 
          marginBottom: '1.5rem', 
          padding: '1rem', 
          backgroundColor: '#fef3c7', 
          border: '2px solid #f59e0b',
          borderRadius: '0.5rem',
          textAlign: 'center',
          fontWeight: 'bold'
        }}>
          ⚠️ Esta es una orden de prueba (Vista Cliente de Administrador). No se realizó ningún pedido real.
        </div>
      )}
      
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
              <Link to={esDesdeCheckout ? ROUTES.CATALOGO : ROUTES.PERFIL} className="btn btn-primary">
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
