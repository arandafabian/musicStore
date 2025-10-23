import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function BrandForm({ marca, onSave, onCancel }) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  useEffect(() => {
    setNombre(marca?.nombre || '');
    setDescripcion(marca?.descripcion || '');
  }, [marca]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre, descripcion }, marca?.id);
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
            placeholder="Ej: Fender"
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
          {marca ? 'Guardar' : 'Crear'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

BrandForm.propTypes = {
  marca: PropTypes.object,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};
