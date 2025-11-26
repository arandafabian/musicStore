import { useCallback, useEffect, useState } from 'react';
import { productoService, categoriaService, marcaService } from '../services';
import { useNavigate } from 'react-router-dom';
import ProductsTableAdmin from '../components/admin/ProductsTableAdmin';
import ProductFormAdmin from '../components/admin/ProductFormAdmin';
import { LoadingCard, ErrorAlert, PageHeader, Modal, Loader } from '../components/ui';
import { ROUTES } from '../constants';

export default function AdminProductos() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMarca, setSelectedMarca] = useState('');

  // Cargar categorías y marcas una sola vez al montar
  useEffect(() => {
    (async () => {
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
    })();
  }, []);

  // Cargar productos cuando cambien los filtros
  const fetchProductos = useCallback(async () => {
    try {
      const filtros = {};
      if (selectedCategory) filtros.categoria = Number(selectedCategory);
      if (selectedMarca) filtros.marca = Number(selectedMarca);
      const res = await productoService.getAll(filtros);
      const allProducts = res?.content || res || [];
      
      // Filtrar localmente por el término de búsqueda
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const filtered = allProducts.filter(p => 
          p.nombre?.toLowerCase().includes(term) ||
          p.descripcion?.toLowerCase().includes(term)
        );
        setProductos(filtered);
      } else {
        setProductos(allProducts);
      }
    } catch (e) {
      setError(e.message || 'Error al cargar productos');
    }
  }, [selectedCategory, selectedMarca, searchTerm]);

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

  const clearFilters = () => { 
    setSearchTerm('');
    setSelectedCategory(''); 
    setSelectedMarca(''); 
  };

  if (loading) {
    return <Loader variant="spinner" size="lg" text="Cargando productos..." fullScreen />;
  }

  if (error) {
    return (
      <div className="admin-wrapper">
        <ErrorAlert message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="admin-wrapper">
      <PageHeader
        title="Administración de Productos"
        subtitle="Gestiona el inventario, precios e imágenes."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => navigate(ROUTES.ADMIN.PRODUCTOS_NUEVO)}
          >
            + Nuevo producto
          </button>
        }
      />

      <section className="admin-filters card">
        <div className="filters-grid">
          <div className="filter">
            <label className="label-row">Buscar</label>
            <input
              type="text"
              className="input"
              placeholder="Por nombre o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter">
            <label className="label-row">Categoría</label>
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
            <label className="label-row">Marca</label>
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

          {(searchTerm || selectedCategory || selectedMarca) && (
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

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
      >
        <ProductFormAdmin
          producto={editing}
          categorias={categorias}
          marcas={marcas}
          onSaved={onSaved}
          onCancel={() => { setModalOpen(false); setEditing(null); }}
        />
      </Modal>
    </div>
  );
}
