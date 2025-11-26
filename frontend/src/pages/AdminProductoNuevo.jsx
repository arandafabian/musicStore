import { useNavigate } from 'react-router-dom';
import ProductFormAdmin from '../components/admin/ProductFormAdmin';
import { categoriaService, marcaService } from '../services';
import { useEffect, useState } from 'react';
import { Loader } from '../components/ui';
import { ROUTES } from '../constants';

export default function AdminProductoNuevo() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [c, m] = await Promise.all([
          categoriaService.getAll(),
          marcaService.getAll()
        ]);
        setCategorias(c?.content || c || []);
        setMarcas(m?.content || m || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSaved = () => navigate(ROUTES.ADMIN.PRODUCTOS);

  if (loading) return <Loader variant="pulse" size="lg" text="Cargando formulario..." fullScreen />;

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <div>
          <h2 className="title">Crear nuevo producto</h2>
          <p className="muted">Completa los datos y guarda para publicarlo.</p>
        </div>
        <div className="admin-actions">
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>Volver</button>
        </div>
      </header>

      <section className="panel">
        <div className="panel-body">
          <ProductFormAdmin
            producto={null}
            categorias={categorias}
            marcas={marcas}
            onSaved={handleSaved}
            onCancel={() => navigate(-1)}
          />
        </div>
      </section>
    </div>
  );
}
