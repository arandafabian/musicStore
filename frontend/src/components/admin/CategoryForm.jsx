import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function CategoryForm({ categoria, onSave, onCancel }) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  useEffect(() => {
    setNombre(categoria?.nombre || '');
    setDescripcion(categoria?.descripcion || '');
  }, [categoria]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre, descripcion }, categoria?.id);
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-row">
          <label className="label">Nombre</label>
          <input
            className="input"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Cuerdas"
            required
          />
        </div>

        <div className="form-row">
          <label className="label">Descripción</label>
          <textarea
            className="textarea"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Opcional"
            rows={3}
          />
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit">
          {categoria ? 'Guardar' : 'Crear'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

CategoryForm.propTypes = {
  categoria: PropTypes.object,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};
