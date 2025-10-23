import { useCallback, useEffect, useState } from 'react';
import { apiService } from '../lib/api';
import ProductsTableAdmin from '../components/admin/ProductsTableAdmin';
import ProductFormAdmin from '../components/admin/ProductFormAdmin';

export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMarca, setSelectedMarca] = useState('');

  const fetchBase = useCallback(async () => {
    try {
      setLoading(true);
      const [c, m] = await Promise.all([
        apiService.getCategorias(),
        apiService.getMarcas()
      ]);
      setCategorias(c?.content || c || []);
      setMarcas(m?.content || m || []);
      setError('');
    } catch {
      setError('No se pudieron cargar categorías/marcas.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProductos = useCallback(async () => {
    try {
      const filtros = {};
      if (selectedCategory) filtros.categoria = Number(selectedCategory);
      if (selectedMarca) filtros.marca = Number(selectedMarca);
      const res = await apiService.getProductos(filtros);
      setProductos(res?.content || res || []);
    } catch (e) {
      setError(e.message || 'Error al cargar productos');
    }
  }, [selectedCategory, selectedMarca]);

  useEffect(() => { fetchBase(); }, [fetchBase]);
  useEffect(() => { fetchProductos(); }, [fetchProductos]);

  const onCreate = () => { setEditing(null); setModalOpen(true); };
  const onEdit = (p) => { setEditing(p); setModalOpen(true); };
  const onDelete = async (p) => {
    if (!confirm(`¿Eliminar "${p?.nombre}"?`)) return;
    await apiService.eliminarProducto(p.id);
    await fetchProductos();
  };

  const onSaved = async () => {
    setModalOpen(false);
    setEditing(null);
    await fetchProductos();
  };

  const clearFilters = () => { setSelectedCategory(''); setSelectedMarca(''); };

  if (loading) return <div className="admin-wrapper">Cargando...</div>;
  if (error) return <div className="admin-wrapper"><div className="error">{error}</div></div>;

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <h2>Administración de Productos</h2>
        <div className="admin-actions">
          <button onClick={onCreate}>+ Nuevo producto</button>
        </div>
      </header>

      <section className="admin-filters">
        <div className="filter">
          <label>Categoría</label>
          <select value={selectedCategory} onChange={(e)=>setSelectedCategory(e.target.value)}>
            <option value="">Todas</option>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div className="filter">
          <label>Marca</label>
          <select value={selectedMarca} onChange={(e)=>setSelectedMarca(e.target.value)}>
            <option value="">Todas</option>
            {marcas.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
          </select>
        </div>
        {(selectedCategory || selectedMarca) && (
          <button className="btn-secondary" onClick={clearFilters}>Limpiar filtros</button>
        )}
      </section>

      <ProductsTableAdmin items={productos} onEdit={onEdit} onDelete={onDelete} />

      {modalOpen && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-head">
              <h3>{editing ? 'Editar producto' : 'Nuevo producto'}</h3>
              <button className="close" onClick={()=>{ setModalOpen(false); setEditing(null); }}>✕</button>
            </div>
            <ProductFormAdmin
              producto={editing}
              categorias={categorias}
              marcas={marcas}
              onSaved={onSaved}
              onCancel={()=>{ setModalOpen(false); setEditing(null); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
