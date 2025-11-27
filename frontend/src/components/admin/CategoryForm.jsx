import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function CategoryForm({ categoria, onSave, onCancel }) {
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    if (categoria) {
      setNombre(categoria.nombre || '');
    } else {
      setNombre('');
    }
  }, [categoria]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre }, categoria?.id);
    // Limpiar el input después de enviar (se limpiará cuando categoria se ponga en null)
    if (!categoria) {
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
            placeholder="Ej: Cuerdas"
            required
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
