import { useCallback, useEffect, useState } from 'react';
import { apiService } from '../lib/api';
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
        apiService.getCategorias(),
        apiService.getMarcas()
      ]);
      setCategorias(c?.content || c || []);
      setMarcas(m?.content || m || []);
      setError('');
    } catch {
      setError('No se pudieron cargar el Catálogo (categorías y marcas).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const onSaveCategoria = async (payload, id) => {
    if (id) await apiService.actualizarCategoria(id, payload);
    else await apiService.crearCategoria(payload);
    setEditingCategoria(null);
    await fetchAll();
  };

  const onSaveMarca = async (payload, id) => {
    if (id) await apiService.actualizarMarca(id, payload);
    else await apiService.crearMarca(payload);
    setEditingMarca(null);
    await fetchAll();
  };

  const onDeleteCategoria = async (cat) => {
    if (!confirm(`¿Eliminar categoría "${cat.nombre}"?`)) return;
    await apiService.eliminarCategoria(cat.id);
    await fetchAll();
  };

  const onDeleteMarca = async (m) => {
    if (!confirm(`¿Eliminar marca "${m.nombre}"?`)) return;
    await apiService.eliminarMarca(m.id);
    await fetchAll();
  };

  if (loading) return <div className="admin-wrapper">Cargando...</div>;
  if (error) return <div className="admin-wrapper"><div className="error">{error}</div></div>;

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <h2>Catálogo: Categorías y Marcas</h2>
      </header>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><h3>{editingCategoria ? 'Editar categoría' : 'Crear categoría'}</h3></div>
          <CategoryForm categoria={editingCategoria} onCancel={() => setEditingCategoria(null)} onSave={onSaveCategoria}/>
          <CategoryTable items={categorias} onEdit={setEditingCategoria} onDelete={onDeleteCategoria}/>
        </section>

        <section className="panel">
          <div className="panel-head"><h3>{editingMarca ? 'Editar marca' : 'Crear marca'}</h3></div>
          <BrandForm marca={editingMarca} onCancel={() => setEditingMarca(null)} onSave={onSaveMarca}/>
          <BrandTable items={marcas} onEdit={setEditingMarca} onDelete={onDeleteMarca}/>
        </section>
      </div>
    </div>
  );
}
