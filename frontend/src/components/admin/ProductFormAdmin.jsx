import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { productoService } from '../../services';
import { useProductImage } from '../../hooks';

export default function ProductFormAdmin({ producto, categorias, marcas, onSaved, onCancel }) {
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    categoriaId: '',
    marcaId: '',
    imagen: ''
  });

  const imagePreview = useProductImage(form.imagen);

  useEffect(() => {
    if (producto) {
      // Manejar diferentes estructuras que puede tener el producto
      const categoriaId = producto?.categoriaId 
        || producto?.categoria?.id 
        || producto?.idCategoria 
        || '';
      
      const marcaId = producto?.marcaId 
        || producto?.marca?.id 
        || producto?.idMarca 
        || '';

      setForm({
        nombre: producto?.nombre || '',
        descripcion: producto?.descripcion || '',
        precio: producto?.precio ?? '',
        stock: producto?.stock ?? '',
        categoriaId: String(categoriaId),
        marcaId: String(marcaId),
        imagen: producto?.imagenBase64 || ''
      });
    } else {
      // Reset form cuando no hay producto (crear nuevo)
      setForm({
        nombre: '',
        descripcion: '',
        precio: '',
        stock: '',
        categoriaId: '',
        marcaId: '',
        imagen: ''
      });
    }
  }, [producto]);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: form.nombre,
      descripcion: form.descripcion,
      precio: Number(form.precio),
      stock: Number(form.stock),
      categoriaId: Number(form.categoriaId),
      marcaId: Number(form.marcaId),
      imagen: form.imagen || undefined
    };

    if (producto?.id) {
      await productoService.update(producto.id, payload);
    } else {
      await productoService.create(payload);
    }
    onSaved?.();
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'image/png') {
      alert('Solo se permiten imágenes PNG');
      e.target.value = ''; // Limpiar input
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      // Extraer solo la parte base64 (después de la coma)
      const rawBase64 = result.split(',')[1];
      set('imagen', rawBase64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-grid two">
        <div className="form-row">
          <label className="label">Nombre</label>
          <input className="input" value={form.nombre} onChange={(e)=>set('nombre', e.target.value)} required />
        </div>

        <div className="form-row">
          <label className="label">Precio</label>
          <input className="input" type="number" min="0" step="0.01"
                 value={form.precio} onChange={(e)=>set('precio', e.target.value)} required />
        </div>

        <div className="form-row">
          <label className="label">Stock</label>
          <input className="input" type="number" min="0"
                 value={form.stock} onChange={(e)=>set('stock', e.target.value)} required />
        </div>

        <div className="form-row">
          <label className="label">Categoría</label>
          <select className="select" value={form.categoriaId} onChange={(e)=>set('categoriaId', e.target.value)} required>
            <option value="">Seleccionar…</option>
            {categorias?.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>

        <div className="form-row">
          <label className="label">Marca</label>
          <select className="select" value={form.marcaId} onChange={(e)=>set('marcaId', e.target.value)} required>
            <option value="">Seleccionar…</option>
            {marcas?.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
          </select>
        </div>

        <div className="form-row span-2">
          <label className="label">Descripción</label>
          <textarea className="textarea" rows={4}
                    value={form.descripcion} onChange={(e)=>set('descripcion', e.target.value)} />
        </div>

        <div className="form-row">
          <label className="label">Imagen (opcional)</label>
          <input className="input" type="file" accept="image/png" onChange={handleImage} />
          {form.imagen && (
            <div style={{ marginTop: '0.5rem' }}>
              <img 
                src={imagePreview} 
                alt="Vista previa" 
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '200px', 
                  objectFit: 'contain',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }} 
              />
            </div>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit">{producto ? 'Guardar cambios' : 'Crear producto'}</button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}

ProductFormAdmin.propTypes = {
  producto: PropTypes.object,
  categorias: PropTypes.array.isRequired,
  marcas: PropTypes.array.isRequired,
  onSaved: PropTypes.func,
  onCancel: PropTypes.func.isRequired,
};
