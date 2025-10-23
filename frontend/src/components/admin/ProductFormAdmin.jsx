import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { apiService } from '../../lib/api';

const getImageSrc = (imagen) => {
  if (!imagen) return '/placeholder-product.png';
  if (typeof imagen !== 'string') return '/placeholder-product.png';
  const t = imagen.trim();
  if (t.startsWith('data:')) return t;
  if (t.startsWith('http') || t.startsWith('/')) return t;
  const base64Regex = /^[A-Za-z0-9+/=\s]+$/;
  if (base64Regex.test(t) && t.length > 100) {
    let mime = 'image/png';
    if (t.startsWith('/9j')) mime = 'image/jpeg';
    else if (t.startsWith('iVBOR')) mime = 'image/png';
    return `data:${mime};base64,${t}`;
  }
  try { const decoded = decodeURIComponent(t); if (decoded.startsWith('data:')) return decoded; } catch {}
  return '/placeholder-product.png';
};

const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

export default function ProductFormAdmin({ producto, categorias, marcas, onSaved, onCancel }) {
  const [form, setForm] = useState({
    id: undefined, nombre: '', descripcion: '',
    precio: 0, stock: 0, categoriaId: '', marcaId: '', imagenBase64: '',
  });
  const [preview, setPreview] = useState('/placeholder-product.png');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (producto) {
      setForm({
        id: producto.id,
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        precio: Number(producto.precio || 0),
        stock: Number(producto.stock || 0),
        categoriaId: producto.categoriaId || producto.categoria?.id || '',
        marcaId: producto.marcaId || producto.marca?.id || '',
        imagenBase64: producto.imagenBase64 || '',
      });
      setPreview(getImageSrc(producto.imagenBase64));
    } else {
      setForm({ id: undefined, nombre: '', descripcion: '', precio: 0, stock: 0, categoriaId: '', marcaId: '', imagenBase64: '' });
      setPreview('/placeholder-product.png');
    }
  }, [producto]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: (name === 'precio' || name === 'stock') ? Number(value) : value }));
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await fileToBase64(file);
    setForm(f => ({ ...f, imagenBase64: b64 }));
    setPreview(getImageSrc(b64));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        nombre: form.nombre?.trim(),
        descripcion: form.descripcion?.trim(),
        precio: Number(form.precio || 0),
        stock: Number(form.stock || 0),
        categoriaId: form.categoriaId ? Number(form.categoriaId) : null,
        marcaId: form.marcaId ? Number(form.marcaId) : null,
        imagenBase64: form.imagenBase64 || '',
      };
      if (form.id) await apiService.actualizarProducto(form.id, payload);
      else await apiService.crearProducto(payload);
      onSaved?.();
    } catch (err) {
      alert(err?.message || 'Error al guardar');
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="grid">
        <div className="col">
          <label>Nombre</label>
          <input name="nombre" value={form.nombre} onChange={handleChange} required />

          <label>Descripción</label>
          <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={4} />

          <div className="row-2">
            <div>
              <label>Precio (USD)</label>
              <input type="number" step="0.01" name="precio" value={form.precio} onChange={handleChange} required />
            </div>
            <div>
              <label>Stock</label>
              <input type="number" step="1" name="stock" value={form.stock} onChange={handleChange} />
            </div>
          </div>

          <div className="row-2">
            <div>
              <label>Categoría</label>
              <select name="categoriaId" value={form.categoriaId} onChange={handleChange}>
                <option value="">— Sin categoría —</option>
                {(categorias||[]).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label>Marca</label>
              <select name="marcaId" value={form.marcaId} onChange={handleChange}>
                <option value="">— Sin marca —</option>
                {(marcas||[]).map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label>Imagen</label>
            <input type="file" accept="image/*" onChange={handleFile} />
            <small>Puedes pegar base64/URL ↴</small>
            <input name="imagenBase64" value={form.imagenBase64} onChange={handleChange} placeholder="base64 o URL" />
          </div>

          <div className="actions">
            <button type="submit" disabled={loading}>{form.id ? 'Guardar cambios' : 'Crear'}</button>
            <button type="button" className="btn-secondary" onClick={onCancel}>Cancelar</button>
          </div>
        </div>

        <div className="col preview">
          <div className="preview-box">
            <img src={preview} alt={form.nombre || 'preview'} onError={(e)=>{ e.currentTarget.src='/placeholder-product.png'; }} />
          </div>
        </div>
      </div>
    </form>
  );
}

ProductFormAdmin.propTypes = {
  producto: PropTypes.object,
  categorias: PropTypes.array,
  marcas: PropTypes.array,
  onSaved: PropTypes.func,
  onCancel: PropTypes.func,
};
