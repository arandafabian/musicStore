import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { categoriaService, marcaService } from '../services';
import { fetchCategorias, fetchMarcas } from '../store/slice/filtersSlice';
import { useFilters } from '../hooks';
import { Loader, ErrorAlert } from '../components/ui';
import CategoryForm from '../components/admin/CategoryForm';
import BrandForm from '../components/admin/BrandForm';
import CategoryTable from '../components/admin/CategoryTable';
import BrandTable from '../components/admin/BrandTable';

export default function AdminCatalogo() {
  const dispatch = useDispatch();
  const { categorias, marcas, loading: filtersLoading } = useFilters();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [editingCategoria, setEditingCategoria] = useState(null);
  const [editingMarca, setEditingMarca] = useState(null);

  const refreshFilters = async () => {
    await Promise.all([
      dispatch(fetchCategorias()),
      dispatch(fetchMarcas())
    ]);
  };

  const onSaveCategoria = async (payload, id) => {
    try {
      setLoading(true);
      if (id) await categoriaService.update(id, payload);
      else await categoriaService.create(payload);
      setEditingCategoria(null);
      await refreshFilters();
      setError('');
    } catch (e) {
      const errorMsg = e.data?.message || e.message || 'Error al guardar categoría';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const onSaveMarca = async (payload, id) => {
    try {
      setLoading(true);
      if (id) await marcaService.update(id, payload);
      else await marcaService.create(payload);
      setEditingMarca(null);
      await refreshFilters();
      setError('');
    } catch (e) {
      const errorMsg = e.data?.message || e.message || 'Error al guardar marca';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const onDeleteCategoria = async (c) => {
    if (!confirm(`¿Eliminar categoría "${c.nombre}"?`)) return;
    try {
      setLoading(true);
      await categoriaService.delete(c.id);
      await refreshFilters();
      setError('');
    } catch (e) {
      const errorMsg = e.data?.message || e.message || 'Error al eliminar categoría';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const onDeleteMarca = async (m) => {
    if (!confirm(`¿Eliminar marca "${m.nombre}"?`)) return;
    try {
      setLoading(true);
      await marcaService.delete(m.id);
      await refreshFilters();
      setError('');
    } catch (e) {
      const errorMsg = e.data?.message || e.message || 'Error al eliminar marca';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (filtersLoading && categorias.length === 0) {
    return <Loader variant="spinner" size="lg" text="Cargando catálogo..." fullScreen />;
  }

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <div>
          <h2 className="title">Catálogo: Categorías y Marcas</h2>
          <p className="muted">Crea, edita y elimina categorias y marcas del catálogo.</p>
        </div>
      </header>

      {error && (
        <div style={{ marginBottom: '1.5rem' }}>
          <ErrorAlert message={error} onClose={() => setError('')} />
        </div>
      )}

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
