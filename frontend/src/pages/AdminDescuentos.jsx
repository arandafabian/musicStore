import { useEffect, useState } from 'react';
import { apiService } from '../lib/api';
import { Link } from 'react-router-dom';

const Tipos = [
  { value: 'PERCENT', label: 'Porcentaje (%)' },
  { value: 'FIXED', label: 'Monto fijo' },
];

// Helpers de formateo:
const isPercent = (tipo) => String(tipo || '').toUpperCase().startsWith('PERC');
const toNumber = (v, def = 0) => (typeof v === 'number' ? v : Number(v ?? def));
const formatMoney = (n) =>
  toNumber(n).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AdminDescuentos() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null);
  const [error, setError] = useState('');

  const empty = {
    nombre: '',
    tipo: 'PERCENT',
    valor: 10,
    fechaInicio: new Date().toISOString().slice(0, 16),
    fechaFin: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 16),
    activo: true,
    esGlobal: true,
    idProducto: '',
    idCategoria: '',
    minCompra: '',
  };
  const [form, setForm] = useState(empty);

  const load = async () => {
    try {
      setLoading(true);
      const res = await apiService.getDescuentos();
      setItems(res || []);
      setError('');
    } catch (e) {
      setError(e.message || 'Error al cargar descuentos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startCreate = () => {
    setEdit(null);
    setForm(empty);
  };

  const startEdit = (d) => {
    setEdit(d.id);
    setForm({
      nombre: d.nombre,
      tipo: String(d.tipo || 'PERCENT'),
      valor: toNumber(d.valor),
      fechaInicio: (d.fechaInicio || '').slice(0, 16),
      fechaFin: (d.fechaFin || '').slice(0, 16),
      activo: !!d.activo,
      esGlobal: !!d.esGlobal,
      idProducto: d.producto?.id || '',
      idCategoria: d.categoria?.id || '',
      minCompra: d.minCompra ?? '',
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: form.nombre,
      tipo: form.tipo,
      valor: toNumber(form.valor),
      fechaInicio: new Date(form.fechaInicio),
      fechaFin: new Date(form.fechaFin),
      activo: !!form.activo,
      esGlobal: !!form.esGlobal,
      minCompra: form.minCompra ? toNumber(form.minCompra) : null,
      // mapeo alcance:
      producto: form.idProducto ? { id: Number(form.idProducto) } : null,
      categoria: form.idCategoria ? { id: Number(form.idCategoria) } : null,
    };
    try {
      if (edit) await apiService.actualizarDescuento(edit, payload);
      else await apiService.crearDescuento(payload);
      await load();
      startCreate();
    } catch (e) {
      alert(e.message);
    }
  };

  const remove = async (d) => {
    if (!confirm(`Eliminar descuento "${d.nombre}"?`)) return;
    await apiService.eliminarDescuento(d.id);
    await load();
  };

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <div>
          <h2 className="title">Descuentos</h2>
        <p className="muted">Gestioná descuentos por producto, categoría o globales.</p>
        </div>
        <div className="admin-actions">
          <Link to="/admin/productos" className="btn btn-secondary btn-sm">Productos</Link>
          <Link to="/admin/catalogo" className="btn btn-secondary btn-sm">Catálogo</Link>
        </div>
      </header>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><h3>{edit ? 'Editar descuento' : 'Nuevo descuento'}</h3></div>
          <div className="panel-body">
            <form className="form-grid" onSubmit={submit}>
              <div>
                <label className="label">Nombre</label>
                <input
                  className="input"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Tipo</label>
                <select
                  className="select"
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                >
                  {Tipos.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Valor {isPercent(form.tipo) ? '(%)' : '(monto)'}</label>
                <input
                  type="number"
                  className="input"
                  value={form.valor}
                  step="0.01"
                  onChange={(e) => setForm({ ...form, valor: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Desde</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={form.fechaInicio}
                  onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Hasta</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={form.fechaFin}
                  onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
                  required
                />
              </div>

              <div className="col-span-2">
                <div className="checkbox-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={form.activo}
                      onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                    />{' '}
                    Activo
                  </label>
                </div>
              </div>

              <div className="col-span-2">
                <p className="muted">
                  Alcance (elegí <b>uno</b>):
                </p>
                <div className="grid-3">
                  <label className="label">Producto (ID)</label>
                  <input
                    className="input"
                    placeholder="ej: 101"
                    value={form.idProducto}
                    onChange={(e) =>
                      setForm({ ...form, idProducto: e.target.value, idCategoria: '', esGlobal: false })
                    }
                  />
                  <div />
                  <label className="label">Categoría (ID)</label>
                  <input
                    className="input"
                    placeholder="ej: 5"
                    value={form.idCategoria}
                    onChange={(e) =>
                      setForm({ ...form, idCategoria: e.target.value, idProducto: '', esGlobal: false })
                    }
                  />
                  <div />
                  <label className="label">Global</label>
                  <input
                    type="checkbox"
                    checked={form.esGlobal}
                    onChange={(e) =>
                      setForm({ ...form, esGlobal: e.target.checked, idProducto: '', idCategoria: '' })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="label">Mínimo compra (opcional)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={form.minCompra}
                  onChange={(e) => setForm({ ...form, minCompra: e.target.value })}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {edit ? 'Guardar' : 'Crear'}
                </button>
                {edit && (
                  <button type="button" className="btn btn-secondary" onClick={startCreate}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h3>Listado</h3></div>
          <div className="panel-body">
            {loading ? (
              <div className="skeleton-card h-56" />
            ) : error ? (
              <div className="alert error">{error}</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      {/* Columna Tipo eliminada */}
                      <th>Valor</th>
                      <th>Alcance</th>
                      <th>Vigencia</th>
                      <th>Activo</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 && (
                      <tr>
                        <td colSpan="7" className="muted" style={{ textAlign: 'center', padding: '24px' }}>
                          Sin descuentos
                        </td>
                      </tr>
                    )}
                    {items.map((d) => (
                      <tr key={d.id}>
                        <td className="muted">#{d.id}</td>
                        <td>{d.nombre}</td>
                        <td>
                          {isPercent(d.tipo) ? `${toNumber(d.valor)}%` : `US$ ${formatMoney(d.valor)}`}
                        </td>
                        <td>
                          {d.esGlobal ? (
                            <span className="badge">Global</span>
                          ) : d.producto ? (
                            <>Producto #{d.producto.id}</>
                          ) : d.categoria ? (
                            <>Categoría #{d.categoria.id}</>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          {(d.fechaInicio || '').replace('T', ' ')} → {(d.fechaFin || '').replace('T', ' ')}
                        </td>
                        <td>
                          {d.activo ? (
                            <span className="badge badge-success">Sí</span>
                          ) : (
                            <span className="badge badge-neutral">No</span>
                          )}
                        </td>
                        <td className="row-actions">
                          <button className="btn btn-secondary btn-sm" onClick={() => startEdit(d)}>
                            Editar
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => remove(d)}>
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
