import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function CategoryForm({ categoria, onSave, onCancel }) {
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  useEffect(() => { if (categoria) setForm({ nombre: categoria.nombre || '', descripcion: categoria.descripcion || '' }); }, [categoria]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre: form.nombre?.trim(), descripcion: form.descripcion?.trim() }, categoria?.id);
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <label>Nombre</label>
      <input value={form.nombre} onChange={(e)=>setForm(f=>({...f, nombre:e.target.value}))} required />
      <label>Descripción</label>
      <textarea value={form.descripcion} onChange={(e)=>setForm(f=>({...f, descripcion:e.target.value}))} rows={3} />
      <div className="actions">
        <button type="submit">{categoria?.id ? 'Guardar cambios' : 'Crear'}</button>
        {onCancel && <button type="button" className="btn-secondary" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
CategoryForm.propTypes = { categoria: PropTypes.object, onSave: PropTypes.func, onCancel: PropTypes.func };
