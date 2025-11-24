import { useCallback, useEffect, useMemo, useState } from 'react';
import { pedidoService } from '../services';
import OrdersTableAdmin from '../components/admin/OrdersTableAdmin';
import { LoadingCard, ErrorAlert, PageHeader, Loader } from '../components/ui';

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');

  const fetchPedidos = useCallback(async () => {
    try {
      setLoading(true);
      const data = await pedidoService.admin.getAll();
      setPedidos(data?.content || data || []);
      setError('');
    } catch (e) {
      setError(e.message || 'No se pudieron cargar los pedidos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPedidos(); }, [fetchPedidos]);

  const estadosDisponibles = useMemo(() => {
    const set = new Set(
      (pedidos || [])
        .map(p => (p?.estado ?? p?.status))
        .filter(Boolean)
    );
    return Array.from(set);
  }, [pedidos]);

  const filtrados = useMemo(() => {
    let list = [...pedidos];
    if (estado) {
      list = list.filter(p => String(p?.estado ?? p?.status).toUpperCase() === estado.toUpperCase());
    }
    if (q) {
      const s = q.trim().toLowerCase();
      list = list.filter(p => {
        const id = String(p?.id ?? p?.pedidoId ?? '');
        const email = (p?.usuario?.email || p?.emailUsuario || p?.cliente?.email || '').toLowerCase();
        return id.includes(s) || email.includes(s);
      });
    }
    return list;
  }, [pedidos, estado, q]);

  if (loading) return <Loader variant="spinner" size="lg" text="Cargando pedidos..." fullScreen />;
  
  if (error) return (
    <div className="admin-wrapper">
      <ErrorAlert message={error} onRetry={fetchPedidos} />
    </div>
  );

  return (
    <div className="admin-wrapper">
      <PageHeader
        title="Administración de Pedidos"
        subtitle="Listado de pedidos recientes y su estado."
      />

      <section className="admin-filters card">
        <div className="filters-grid">
          <div className="filter">
            <label className="label-row">Buscar</label>
            <input
              className="input"
              placeholder="Por #ID o email…"
              value={q}
              onChange={(e)=>setQ(e.target.value)}
            />
          </div>
          <div className="filter">
            <label className="label-row">Estado</label>
            <select className="select" value={estado} onChange={(e)=>setEstado(e.target.value)}>
              <option value="">Todos</option>
              {estadosDisponibles.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
          {(q || estado) && (
            <div className="filter actions">
              <button className="btn btn-secondary" onClick={()=>{ setQ(''); setEstado(''); }}>
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="panel mt-3">
        <div className="panel-body">
          <OrdersTableAdmin items={filtrados} />
        </div>
      </section>
    </div>
  );
}
