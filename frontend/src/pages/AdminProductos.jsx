import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { productoService, categoriaService, marcaService } from '../services';
import ProductsTableAdmin from '../components/admin/ProductsTableAdmin';
import ProductFormAdmin from '../components/admin/ProductFormAdmin';
import { useNavigate } from 'react-router-dom';

export default function AdminProductos() {
  const navigate = useNavigate();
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
        categoriaService.getAll(),
        marcaService.getAll(),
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
      const res = await productoService.getAll(filtros);
      setProductos(res?.content || res || []);
    } catch (e) {
      setError(e.message || 'Error al cargar productos');
    }
  }, [selectedCategory, selectedMarca]);

  useEffect(() => { fetchBase(); }, [fetchBase]);
  useEffect(() => { fetchProductos(); }, [fetchProductos]);

  // Acciones
  const onCreate = () => { setEditing(null); setModalOpen(true); };
  const onEdit = (p) => { setEditing(p); setModalOpen(true); };
  const onDelete = async (p) => {
    if (!confirm(`¿Eliminar "${p?.nombre}"?`)) return;
    await productoService.delete(p.id);
    await fetchProductos();
  };
  const onSaved = async () => {
    setModalOpen(false);
    setEditing(null);
    await fetchProductos();
  };

  const clearFilters = () => { setSelectedCategory(''); setSelectedMarca(''); };

  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') { setModalOpen(false); setEditing(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  if (loading) {
    return (
      <div className="admin-wrapper">
        <div className="skeleton-card h-56" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-wrapper">
        <div className="alert error">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <div>
          <h2 className="title">Administración de Productos</h2>
          <p className="muted">Gestiona el inventario, precios e imágenes.</p>
        </div>
        <div className="admin-actions">
          <button
            className="btn btn-primary"
            onClick={() => navigate('/admin/productos/nuevo')}
          >
            + Nuevo producto
          </button>
        </div>
      </header>

      <section className="admin-filters card">
        <div className="filters-grid">
          <div className="filter">
            <div className="label-row">
              <span className="icon">📁</span>
              <label className="label">Categoría</label>
            </div>
            <select
              className="select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div className="filter">
            <div className="label-row">
              <span className="icon">🏷️</span>
              <label className="label">Marca</label>
            </div>
            <select
              className="select"
              value={selectedMarca}
              onChange={(e) => setSelectedMarca(e.target.value)}
            >
              <option value="">Todas</option>
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>
          </div>

          {(selectedCategory || selectedMarca) && (
            <div className="filter actions">
              <button className="btn btn-secondary" onClick={clearFilters}>
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="panel table-section">
        <div className="panel-body">
          <ProductsTableAdmin
            items={productos}
            onEdit={onEdit}
            onDelete={onDelete}
            className="table table-hover"
          />
        </div>
      </section>

      {modalOpen &&
        createPortal(
          <div className="modal-overlay" role="dialog" aria-modal="true">
            <div
              className="modal-backdrop"
              onClick={() => { setModalOpen(false); setEditing(null); }}
            />
            <div className="modal-box" role="document">
              <div className="modal-head">
                <h3 className="modal-title" style={{ margin: 0 }}>
                  {editing ? 'Editar producto' : 'Nuevo producto'}
                </h3>
                <button
                  className="btn btn-light btn-sm"
                  onClick={() => { setModalOpen(false); setEditing(null); }}
                  aria-label="Cerrar"
                >
                  ✕
                </button>
              </div>
              <div className="modal-body modal-body-scroll">
                <ProductFormAdmin
                  producto={editing}
                  categorias={categorias}
                  marcas={marcas}
                  onSaved={onSaved}
                  onCancel={() => { setModalOpen(false); setEditing(null); }}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
