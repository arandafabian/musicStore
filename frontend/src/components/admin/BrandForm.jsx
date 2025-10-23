import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function BrandForm({ marca, onSave, onCancel }) {
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  useEffect(() => { if (marca) setForm({ nombre: marca.nombre || '', descripcion: marca.descripcion || '' }); }, [marca]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre: form.nombre?.trim(), descripcion: form.descripcion?.trim() }, marca?.id);
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <label>Nombre</label>
      <input value={form.nombre} onChange={(e)=>setForm(f=>({...f, nombre:e.target.value}))} required />
      <label>Descripción</label>
      <textarea value={form.descripcion} onChange={(e)=>setForm(f=>({...f, descripcion:e.target.value}))} rows={3} />
      <div className="actions">
        <button type="submit">{marca?.id ? 'Guardar cambios' : 'Crear'}</button>
        {onCancel && <button type="button" className="btn-secondary" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
BrandForm.propTypes = { marca: PropTypes.object, onSave: PropTypes.func, onCancel: PropTypes.func };
