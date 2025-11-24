import { useCallback, useEffect, useState } from 'react';
import { categoriaService, marcaService } from '../services';
import CategoryForm from '../components/admin/CategoryForm';
import BrandForm from '../components/admin/BrandForm';
import CategoryTable from '../components/admin/CategoryTable';
import BrandTable from '../components/admin/BrandTable';

export default function AdminCatalogo() {
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingCategoria, setEditingCategoria] = useState(null);
  const [editingMarca, setEditingMarca] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [c, m] = await Promise.all([
        categoriaService.getAll(),
        marcaService.getAll()
      ]);
      setCategorias(c?.content || c || []);
      setMarcas(m?.content || m || []);
      setError('');
    } catch {
      setError('No se pudieron cargar el catálogo (categorías y marcas).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const onSaveCategoria = async (payload, id) => {
    if (id) await categoriaService.update(id, payload);
    else await categoriaService.create(payload);
    setEditingCategoria(null);
    await fetchAll();
  };

  const onSaveMarca = async (payload, id) => {
    if (id) await marcaService.update(id, payload);
    else await marcaService.create(payload);
    setEditingMarca(null);
    await fetchAll();
  };

  const onDeleteCategoria = async (c) => {
    if (!confirm(`¿Eliminar categoría "${c.nombre}"?`)) return;
    await categoriaService.delete(c.id);
    await fetchAll();
  };

  const onDeleteMarca = async (m) => {
    if (!confirm(`¿Eliminar marca "${m.nombre}"?`)) return;
    await marcaService.delete(m.id);
    await fetchAll();
  };

  if (loading) return <div className="admin-wrapper"><div className="skeleton-card h-32" /></div>;
  if (error) return (
    <div className="admin-wrapper">
      <div className="alert error">{error}</div>
    </div>
  );

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <div>
          <h2 className="title">Catálogo: Categorías y Marcas</h2>
          <p className="muted">Crea, edita y elimina categorias y marcas del catálogo.</p>
        </div>
      </header>

      <div className="grid-2 gap-lg">
        <section className="panel">
          <div className="panel-head">
            <h3 className="panel-title">
              {editingCategoria ? 'Editar categoría' : 'Crear categoría'}
            </h3>
          </div>
          <div className="panel-body">
            <CategoryForm
              categoria={editingCategoria}
              onCancel={() => setEditingCategoria(null)}
              onSave={onSaveCategoria}
            />

            <hr className="divider" />

            <CategoryTable
              items={categorias}
              onEdit={setEditingCategoria}
              onDelete={onDeleteCategoria}
              className="table table-striped table-sm"
            />
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3 className="panel-title">
              {editingMarca ? 'Editar marca' : 'Crear marca'}
            </h3>
          </div>
          <div className="panel-body">
            <BrandForm
              marca={editingMarca}
              onCancel={() => setEditingMarca(null)}
              onSave={onSaveMarca}
            />

            <hr className="divider" />

            <BrandTable
              items={marcas}
              onEdit={setEditingMarca}
              onDelete={onDeleteMarca}
              className="table table-striped table-sm"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
