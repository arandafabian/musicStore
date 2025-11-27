import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function BrandForm({ marca, onSave, onCancel }) {
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    if (marca) {
      setNombre(marca.nombre || '');
    } else {
      setNombre('');
    }
  }, [marca]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre }, marca?.id);
    // Limpiar el input después de enviar (se limpiará cuando marca se ponga en null)
    if (!marca) {
      setNombre('');
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-col">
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
