import { useEffect, useState } from 'react';
import { descuentoService } from '../services';
import { useFilters } from '../hooks';
import { Link } from 'react-router-dom';
import { LoadingCard, ErrorAlert, PageHeader, Badge, Loader } from '../components/ui';
import { ROUTES } from '../constants';

const Tipos = [
  { value: 'PERCENT', label: 'Porcentaje (%)' },
  { value: 'FIXED', label: 'Monto fijo' },
];

const isPercent = (tipo) => String(tipo || '').toUpperCase().startsWith('PERC');
const toNumber = (v, def = 0) => (typeof v === 'number' ? v : Number(v ?? def));
const formatMoney = (n) =>
  toNumber(n).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AdminDescuentos() {
  const { categorias, marcas } = useFilters();
  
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
    idMarca: '',
    idCategoria: '',
    minCompra: '',
  };
  const [form, setForm] = useState(empty);

  const load = async () => {
    try {
      setLoading(true);
      const data = await descuentoService.getAll();
      setItems(data || []);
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
      idMarca: d.idMarca != null ? String(d.idMarca) : '',
      idCategoria: d.idCategoria != null ? String(d.idCategoria) : '',
      minCompra: d.minCompra ?? '',
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    
    // Si no hay marca ni categoría, debe ser global
    const hasMarca = form.idMarca && form.idMarca !== '';
    const hasCategoria = form.idCategoria && form.idCategoria !== '';
    const esGlobal = !hasMarca && !hasCategoria;
    
    const payload = {
      nombre: form.nombre,
      tipo: form.tipo,
      valor: toNumber(form.valor),
      fechaInicio: new Date(form.fechaInicio),
      fechaFin: new Date(form.fechaFin),
      activo: !!form.activo,
      esGlobal: esGlobal,
      minCompra: form.minCompra ? toNumber(form.minCompra) : null,
      marca: hasMarca ? { id: Number(form.idMarca) } : null,
      categoria: hasCategoria ? { id: Number(form.idCategoria) } : null,
    };
    try {
      if (edit) await descuentoService.update(edit, payload);
      else await descuentoService.create(payload);
      await load();
      startCreate();
    } catch (e) {
      alert(e.message);
    }
  };

  const remove = async (d) => {
    if (!confirm(`Eliminar descuento "${d.nombre}"?`)) return;
    await descuentoService.delete(d.id);
    await load();
  };

  return (
    <div className="admin-wrapper">
      <PageHeader
        title="Descuentos"
        subtitle="Gestioná descuentos por producto, categoría o globales."
        actions={
          <>
            <Link to={ROUTES.ADMIN.PRODUCTOS} className="btn btn-secondary btn-sm">Ir a Productos</Link>
            <Link to={ROUTES.ADMIN.CATALOGO} className="btn btn-secondary btn-sm">Ir a Filtros</Link>
          </>
        }
      />

      <section className="panel">
        <div className="panel-head"><h3>{edit ? 'Editar descuento' : 'Nuevo descuento'}</h3></div>
        <div className="panel-body">
          <form className="form-col" onSubmit={submit}>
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
              <label className="label">Mínimo compra (opcional)</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={form.minCompra}
                onChange={(e) => setForm({ ...form, minCompra: e.target.value })}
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

            <div>
              <label className="label">
                <input
                  type="checkbox"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  style={{ marginRight: '8px', width: '2%'}}
                />
                Activo
              </label>
            </div>

            <div>
              <label className="label">Alcance (elegí uno)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '8px' }}>
                <div>
                  <label className="label" style={{ fontSize: '0.875rem' }}>Marca</label>
                  <select
                    className="select"
                    value={form.idMarca}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value) {
                        setForm({ ...form, idMarca: value, idCategoria: '', esGlobal: false });
                      } else {
                        setForm({ ...form, idMarca: '', esGlobal: !form.idCategoria });
                      }
                    }}
                  >
                    <option value="">—</option>
                    {marcas.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" style={{ fontSize: '0.875rem' }}>Categoría</label>
                  <select
                    className="select"
                    value={form.idCategoria}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value) {
                        setForm({ ...form, idCategoria: value, idMarca: '', esGlobal: false });
                      } else {
                        setForm({ ...form, idCategoria: '', esGlobal: !form.idMarca });
                      }
                    }}
                  >
                    <option value="">—</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" style={{ fontSize: '0.875rem' }}>Global</label>
                  <div style={{ marginTop: '8px' }}>
                    <input
                      type="checkbox"
                      checked={form.esGlobal}
                      style={{ width: '10%' }}
                      onChange={(e) =>
                        setForm({ ...form, esGlobal: e.target.checked, idMarca: '', idCategoria: '' })
                      }
                    />
                  </div>
                </div>
              </div>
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

      <section className="panel mt-3">
        <div className="panel-head"><h3>Listado</h3></div>
        <div className="panel-body">
            {loading ? (
              <LoadingCard />
            ) : error ? (
              <ErrorAlert message={error} onRetry={load} />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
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
                            <Badge variant="neutral">Global</Badge>
                          ) : d.nombreMarca ? (
                            <>Marca: {d.nombreMarca}</>
                          ) : d.nombreCategoria ? (
                            <>Categoría: {d.nombreCategoria}</>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          {(d.fechaInicio || '').replace('T', ' ')} → {(d.fechaFin || '').replace('T', ' ')}
                        </td>
                        <td>
                          {d.activo ? (
                            <Badge variant="success">Sí</Badge>
                          ) : (
                            <Badge variant="neutral">No</Badge>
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
    );
  }

