import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { pedidoService, usuarioService } from '../services';
import { formatPrice } from '../utils';
import { Loader } from '../components/ui';
import { useAuth, useCart, useUI } from '../hooks';
import { clearCart } from '../store/slice/cartSlice';
import { ROUTES } from '../constants';

function AddressModal({ open, onClose, onSuccess }) {
    const [form, setForm] = useState({
        calle: '',
        numero: '',
        ciudad: '',
        provincia: '',
        cp: ''
    });
    const [saving, setSaving] = useState(false);

    if (!open) return null;

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const created = await usuarioService.direcciones.create({
                calle: form.calle.trim(),
                numero: form.numero.trim(),
                ciudad: form.ciudad.trim(),
                provincia: form.provincia.trim(),
                cp: form.cp.trim(),
            });
            onSuccess(created);
            onClose();
        } catch (err) {
            console.error(err);
            alert(err?.message || 'No se pudo guardar la dirección');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-head">
                    <h4>Nueva dirección</h4>
                    <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">×</button>
                </div>

                <form className="modal-body" onSubmit={submit}>
                    <div className="form-row">
                        <label className="label">Calle</label>
                        <input className="input" name="calle" value={form.calle} onChange={onChange} required />
                    </div>

                    <div className="form-flex">
                        <div className="form-row">
                            <label className="label">Número</label>
                            <input className="input" name="numero" value={form.numero} onChange={onChange} required />
                        </div>
                        <div className="form-row">
                            <label className="label">CP</label>
                            <input className="input" name="cp" value={form.cp} onChange={onChange} required />
                        </div>
                    </div>

                    <div className="form-flex">
                        <div className="form-row">
                            <label className="label">Ciudad</label>
                            <input className="input" name="ciudad" value={form.ciudad} onChange={onChange} required />
                        </div>
                        <div className="form-row">
                            <label className="label">Provincia</label>
                            <input className="input" name="provincia" value={form.provincia} onChange={onChange} required />
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Guardando…' : 'Guardar dirección'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function PaymentModal({ open, onClose, onSuccess }) {
    const [tipo, setTipo] = useState('CONTRAENTREGA');
    const [saving, setSaving] = useState(false);
    const [card, setCard] = useState({ titular: '', dni: '', numero: '', mes: '', anio: '', cvv: '' });

    if (!open) return null;

    const submit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            let payload;
            
            if (tipo === 'CONTRAENTREGA') {
                payload = { 
                    tipo: 'CONTRAENTREGA',
                    proveedor: 'Contraentrega'
                };
            } else if (tipo === 'TARJETA') {
                payload = {
                    tipo: 'TARJETA',
                    proveedor: 'Tarjeta de Crédito/Débito',
                    titular: card.titular.trim(),
                    dni: card.dni.trim(),
                    numero: card.numero.replace(/\s+/g, ''),
                    vencimiento: `${String(card.mes).padStart(2, '0')}/${card.anio}`,
                    cvv: card.cvv
                };
            }
            
            const created = await usuarioService.MetodosDePago.create(payload);
            onSuccess(created);
            onClose();
        } catch (err) {
            console.error(err);
            alert(err?.message || 'No se pudo guardar el método de pago');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-head">
                    <h4>Nuevo método de pago</h4>
                    <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">×</button>
                </div>

                <form className="modal-body" onSubmit={submit}>
                    <div className="form-row">
                        <label className="label">Elegí el método</label>
                        <div className="radio-group">
                            <label className="radio">
                                <input
                                    type="radio"
                                    name="tipoPago"
                                    value="CONTRAENTREGA"
                                    checked={tipo === 'CONTRAENTREGA'}
                                    onChange={() => setTipo('CONTRAENTREGA')}
                                />
                                <span>Contraentrega</span>
                            </label>
                            <label className="radio">
                                <input
                                    type="radio"
                                    name="tipoPago"
                                    value="TARJETA"
                                    checked={tipo === 'TARJETA'}
                                    onChange={() => setTipo('TARJETA')}
                                />
                                <span>Tarjeta de crédito / débito</span>
                            </label>
                        </div>
                    </div>

                    {tipo === 'CONTRAENTREGA' ? (
                        <div className="form-row">
                            <p className="hint">
                                Pagarás en efectivo al momento de recibir tu pedido.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="form-row">
                                <label className="label">Titular</label>
                                <input
                                    className="input"
                                    value={card.titular}
                                    onChange={(e) => setCard({ ...card, titular: e.target.value })}
                                    required={tipo === 'TARJETA'}
                                    placeholder="Nombre del titular"
                                />
                            </div>

                            <div className="form-row">
                                <label className="label">DNI</label>
                                <input
                                    className="input"
                                    inputMode="numeric"
                                    value={card.dni}
                                    onChange={(e) => setCard({ ...card, dni: e.target.value.replace(/\D/g, '') })}
                                    required={tipo === 'TARJETA'}
                                    placeholder="Número de DNI"
                                />
                            </div>

                            <div className="form-row">
                                <label className="label">Número de Tarjeta</label>
                                <input
                                    className="input"
                                    inputMode="numeric"
                                    placeholder="4111 1111 1111 1111"
                                    value={card.numero}
                                    onChange={(e) => setCard({ ...card, numero: e.target.value })}
                                    required={tipo === 'TARJETA'}
                                />
                            </div>

                            <div className="form-flex">
                                <div className="form-row">
                                    <label className="label">Mes</label>
                                    <input
                                        className="input"
                                        inputMode="numeric"
                                        maxLength={2}
                                        placeholder="MM"
                                        value={card.mes}
                                        onChange={(e) =>
                                            setCard({ ...card, mes: e.target.value.replace(/\D/g, '') })
                                        }
                                        required={tipo === 'TARJETA'}
                                    />
                                </div>
                                <div className="form-row">
                                    <label className="label">Año</label>
                                    <input
                                        className="input"
                                        inputMode="numeric"
                                        maxLength={4}
                                        placeholder="AAAA"
                                        value={card.anio}
                                        onChange={(e) =>
                                            setCard({ ...card, anio: e.target.value.replace(/\D/g, '') })
                                        }
                                        required={tipo === 'TARJETA'}
                                    />
                                </div>
                                <div className="form-row">
                                    <label className="label">CVV</label>
                                    <input
                                        className="input"
                                        inputMode="numeric"
                                        maxLength={4}
                                        value={card.cvv}
                                        onChange={(e) =>
                                            setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })
                                        }
                                        required={tipo === 'TARJETA'}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Guardando…' : 'Guardar método'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Checkout() {
    const dispatch = useDispatch();
    const { user, isAdmin } = useAuth();
    const { isPreviewMode } = useUI();
    const navigate = useNavigate();
    const { items: cartItems, total: cartTotal } = useCart();

    const [direcciones, setDirecciones] = useState([]);
    const [metodos, setMetodos] = useState([]);
    const [idDireccionEnvio, setIdDireccionEnvio] = useState('');
    const [idMetodoPago, setIdMetodoPago] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [showAddress, setShowAddress] = useState(false);
    const [showPayment, setShowPayment] = useState(false);

    const items = cartItems;
    const total = cartTotal;

    const handleEliminarDireccion = async (id) => {
        if (!window.confirm('¿Estás seguro de eliminar esta dirección?')) return;
        
        try {
            await usuarioService.direcciones.delete(id);
            setDirecciones(prev => prev.filter(d => d.id !== id));
            if (String(id) === idDireccionEnvio && direcciones.length > 1) {
                const siguiente = direcciones.find(d => d.id !== id);
                if (siguiente) setIdDireccionEnvio(String(siguiente.id));
            }
        } catch (err) {
            console.error(err);
            alert(err?.message || 'Error al eliminar la dirección');
        }
    };

    const handleEliminarMetodoPago = async (id) => {
        if (!window.confirm('¿Estás seguro de eliminar este método de pago?')) return;
        
        try {
            await usuarioService.MetodosDePago.delete(id);
            setMetodos(prev => prev.filter(m => m.id !== id));
            if (String(id) === idMetodoPago && metodos.length > 1) {
                const siguiente = metodos.find(m => m.id !== id);
                if (siguiente) setIdMetodoPago(String(siguiente.id));
            }
        } catch (err) {
            console.error(err);
            alert(err?.message || 'Error al eliminar el método de pago');
        }
    };

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);

                // Cargar direcciones y métodos de pago si NO es admin, o si es admin en modo preview
                if (!isAdmin || (isAdmin && isPreviewMode)) {
                    const [dirs, pays] = await Promise.all([
                        usuarioService.direcciones.getAll(),
                        usuarioService.MetodosDePago.getAll(),
                    ]);
                    setDirecciones(Array.isArray(dirs) ? dirs : []);
                    setMetodos(Array.isArray(pays) ? pays : []);

                    if (Array.isArray(dirs) && dirs.length > 0) setIdDireccionEnvio(String(dirs[0].id));
                    if (Array.isArray(pays) && pays.length > 0) setIdMetodoPago(String(pays[0].id));
                }

                if (!items.length) setError('Tu carrito está vacío.');
            } catch (e) {
                console.error(e);
                setError('No se pudo cargar la información para el checkout.');
            } finally {
                setLoading(false);
            }
        })();
    }, [items, isAdmin, isPreviewMode]);

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!items.length) return;
        if (!idDireccionEnvio || !idMetodoPago) {
            alert('Seleccioná una dirección de envío y un método de pago.');
            return;
        }

        try {
            setSubmitting(true);
            
            // Si es admin en modo preview, no hacer request real
            if (isAdmin && isPreviewMode) {
                const direccionSeleccionada = direcciones.find(d => d.id === Number(idDireccionEnvio));
                const metodoPagoSeleccionado = metodos.find(m => m.id === Number(idMetodoPago));
                
                const dummyPedido = {
                    id: `PREVIEW-${Date.now()}`,
                    fecha: new Date().toISOString(),
                    total: total,
                    estado: 'PENDIENTE',
                    detalles: items.map(item => ({
                        nombreProducto: item.nombreProducto,
                        cantidad: item.cantidad,
                        precioUnitario: item.precio || item.precioUnitario,
                        subtotal: item.subtotal || (item.precio * item.cantidad)
                    })),
                    direccionEnvio: direccionSeleccionada,
                    metodoPago: metodoPagoSeleccionado,
                    isDummy: true
                };
                
                // Limpiar carrito antes de navegar
                await dispatch(clearCart()).unwrap();
                navigate(ROUTES.PEDIDO(dummyPedido.id), { state: { pedido: dummyPedido, isDummy: true } });
                return;
            }
            
            // Flujo normal para usuarios regulares
            const payload = {
                idDireccionEnvio: Number(idDireccionEnvio),
                idMetodoPago: Number(idMetodoPago),
            };
            const pedido = await pedidoService.create(payload);
            
            // Limpiar carrito después de confirmar pedido
            await dispatch(clearCart()).unwrap();
            
            navigate(ROUTES.PEDIDO(pedido?.id ?? 'ok'), { state: { pedido } });
        } catch (e) {
            console.error(e);
            alert(e?.message || 'Error al generar el pedido.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <Loader variant="spinner" size="lg" text="Cargando checkout..." fullScreen />;
    }

    if (error) {
        return (
            <div className="page-container">
                <h2>Checkout</h2>
                <div className="error-message">{error}</div>
            </div>
        );
    }

    const noDirs = !direcciones || direcciones.length === 0;
    const noPays = !metodos || metodos.length === 0;

    return (
        <div className="page-container checkout">
            <h2>Checkout</h2>
            <form className="checkout-grid" onSubmit={onSubmit}>
                <section className="panel">
                    <div className="panel-head"><h3>Envío</h3></div>
                    <div className="panel-body">
                        {noDirs ? (
                            <div className="alert">
                                No tenés direcciones de envío cargadas.
                                <div className="mt-2">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowAddress(true)}
                                    >
                                        Agregar dirección
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <label className="label">Seleccioná tu dirección</label>
                                <select
                                    className="select"
                                    value={idDireccionEnvio}
                                    onChange={(e) => setIdDireccionEnvio(e.target.value)}
                                    required
                                >
                                    {direcciones.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {`${d.calle || d.direccion || 'Dir.'} ${d.numero || ''} - ${d.ciudad || ''} (${d.cp || ''})`}
                                        </option>
                                    ))}
                                </select>

                                <div className="inline-actions mt-2">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowAddress(true)}>
                                        Nueva dirección
                                    </button>
                                    {idDireccionEnvio && (
                                        <button 
                                            type="button" 
                                            className="btn btn-danger" 
                                            onClick={() => handleEliminarDireccion(Number(idDireccionEnvio))}
                                        >
                                            Eliminar seleccionada
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <section className="panel">
                    <div className="panel-head"><h3>Pago</h3></div>
                    <div className="panel-body">
                        {noPays ? (
                            <div className="alert">
                                No tenés métodos de pago cargados.
                                <div className="mt-2">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowPayment(true)}
                                    >
                                        Agregar método de pago
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <label className="label">Seleccioná el método</label>
                                <select
                                    className="select"
                                    value={idMetodoPago}
                                    onChange={(e) => setIdMetodoPago(e.target.value)}
                                    required
                                >
                                    {metodos.map((m) => (
                                        <option key={m.id} value={m.id}>
                                            {m.tipo ? `${m.tipo}${m.proveedor ? ` - ${m.proveedor}` : ''}` : `Método #${m.id}`}
                                        </option>
                                    ))}
                                </select>

                                {/* Mostrar detalles del método seleccionado */}
                                {idMetodoPago && (() => {
                                    const metodoSeleccionado = metodos.find(m => m.id === Number(idMetodoPago));
                                    if (metodoSeleccionado && metodoSeleccionado.tipo === 'TARJETA') {
                                        return (
                                            <div className="metodo-info mt-2">
                                                <p><strong>Titular:</strong> {metodoSeleccionado.titular || 'N/A'}</p>
                                                <p><strong>Número:</strong> **** **** **** {metodoSeleccionado.numero?.slice(-4) || 'N/A'}</p>
                                                <p><strong>Vencimiento:</strong> {metodoSeleccionado.vencimiento || 'N/A'}</p>
                                            </div>
                                        );
                                    }
                                    return null;
                                })()}

                                <div className="inline-actions mt-2">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowPayment(true)}>
                                        Nuevo método
                                    </button>
                                    {idMetodoPago && (
                                        <button 
                                            type="button" 
                                            className="btn btn-danger" 
                                            onClick={() => handleEliminarMetodoPago(Number(idMetodoPago))}
                                        >
                                            Eliminar seleccionado
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <aside className="panel order-summary">
                    <div className="panel-head"><h3>Resumen</h3></div>
                    <div className="panel-body">
                        <ul className="summary-items">
                            {items.map((it) => (
                                <li key={it.idProducto} className="summary-item">
                                    <div className="summary-line">
                                        <span className="summary-name">{it.nombreProducto}</span>
                                        <span className="summary-qty">x{it.cantidad}</span>
                                    </div>
                                    <div className="summary-line">
                                        <span className="summary-price">{formatPrice(it.subtotal || 0)}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <hr />

                        <div className="summary-total">
                            <span>Total</span>
                            <strong>{formatPrice(total)}</strong>
                        </div>

                        <div className="summary-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => navigate(ROUTES.CATALOGO)}>
                                Volver
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submitting || !items.length || noDirs || noPays}
                                title={noDirs ? 'Cargá una dirección' : noPays ? 'Cargá un método de pago' : 'Confirmar pedido'}
                            >
                                {submitting ? 'Procesando…' : 'Confirmar Pedido'}
                            </button>
                        </div>
                    </div>
                </aside>
            </form>

            <AddressModal
                open={showAddress}
                onClose={() => setShowAddress(false)}
                onSuccess={(created) => {
                    setDirecciones((prev) => {
                        const list = [created, ...prev];
                        if (created?.id != null) setIdDireccionEnvio(String(created.id));
                        return list;
                    });
                }}
            />

            <PaymentModal
                open={showPayment}
                onClose={() => setShowPayment(false)}
                onSuccess={(created) => {
                    setMetodos((prev) => {
                        const list = [created, ...prev];
                        if (created?.id != null) setIdMetodoPago(String(created.id));
                        return list;
                    });
                }}
            />
        </div>
    );
}
