import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useUI } from "../hooks/useUI";
import { useModal } from "../hooks/useModal";
import { usuarioService, pedidoService } from "../services";
import { formatPrice, formatDate } from "../utils";
import { Link } from "react-router-dom";
import { ROUTES } from "../constants";

export const UserProfile = () => {
  const { user, loading: authLoading, checkAuthStatus, isAdmin } = useAuth();
  const { isPreviewMode } = useUI();
  
  // Modales
  const direccionModal = useModal();
  const metodoPagoModal = useModal();
  const editProfileModal = useModal();
  const changePasswordModal = useModal();
  
  const [direcciones, setDirecciones] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingPedidos, setLoadingPedidos] = useState(true);
  const [error, setError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // --- Estados Formularios ---
  const [newDireccion, setNewDireccion] = useState({
    calle: "",
    numero: "",
    ciudad: "",
    cp: "",
  });
  const [newMetodoPago, setNewMetodoPago] = useState({
    tipo: "CONTRAENTREGA",
    proveedor: "Contraentrega",
    titular: "",
    dni: "",
    numero: "",
    mes: "",
    anio: "",
    cvv: "",
  });
  const [formLoading, setFormLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    nombre: "",
    apellido: "",
    email: "",
  });

  const [passwordData, setPasswordData] = useState({
    contrasenaActual: "",
    contrasenaNueva: "",
    confirmarContrasena: "",
  });

  // Cargar datos iniciales
  useEffect(() => {
    const loadProfileData = async () => {
      if (!user) {
        setLoadingData(false);
        setLoadingPedidos(false);
        return;
      }
      setLoadingData(true);
      setLoadingPedidos(true);
      setError("");
      
      setProfileData({
        nombre: user.nombre || "",
        apellido: user.apellido || "",
        email: user.email || "",
      });

      // Cargar direcciones y métodos de pago si NO es admin, o si es admin en modo preview
      if (!isAdmin || (isAdmin && isPreviewMode)) {
        try {
          const [direccionesData, metodosPagoData] = await Promise.all([
            usuarioService.direcciones.getAll(),
            usuarioService.MetodosDePago.getAll(),
          ]).catch((err) => {
            console.error("Err loading addr/pay:", err);
            setError((prev) => (prev ? prev + " " : "") + "Err dir/pago.");
            return [[], []];
          });
          setDirecciones(direccionesData || []);
          setMetodosPago(metodosPagoData || []);
        } catch (err) {
          console.error("Err basic profile:", err);
          setError((prev) => (prev ? prev + " " : "") + "Err datos básicos.");
        } finally {
          setLoadingData(false);
        }
      } else {
        setLoadingData(false);
      }

      try {
        const pedidosData = await pedidoService.getMine();
        const pedidosArray = pedidosData?.content || pedidosData || [];
        setPedidos(pedidosArray);
      } catch (pedidoErr) {
        console.error("Err history:", pedidoErr);
        setError((prev) => (prev ? prev + " " : "") + "Err historial.");
        setPedidos([]);
      } finally {
        setLoadingPedidos(false);
      }
    };

    if (!authLoading) {
      loadProfileData();
    }
  }, [user, authLoading, isPreviewMode]);

  // --- Handlers ---
  const handleDireccionChange = (e) =>
    setNewDireccion({ ...newDireccion, [e.target.name]: e.target.value });

  const handleAddDireccion = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");
    setFormSuccess("");
    try {
      if (!newDireccion.calle || !newDireccion.numero || !newDireccion.ciudad || !newDireccion.cp)
        throw new Error("Campos obligatorios.");
      const direccionCreada = await usuarioService.direcciones.create(newDireccion);
      setDirecciones((prev) => [...prev, direccionCreada]);
      setNewDireccion({ calle: "", numero: "", ciudad: "", cp: "" });
      direccionModal.close();
      setFormSuccess("¡Dirección agregada!");
      setTimeout(() => setFormSuccess(""), 3000);
    } catch (err) {
      setError("Error: " + err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleMetodoPagoChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "tipo") {
      const selectedTipo = value;
      let proveedor = "";
      
      if (selectedTipo === "CONTRAENTREGA") {
        proveedor = "Contraentrega";
      } else if (selectedTipo === "TARJETA") {
        proveedor = "Tarjeta de Crédito/Débito";
      }
      
      setNewMetodoPago({ 
        tipo: selectedTipo, 
        proveedor,
        titular: "",
        dni: "",
        numero: "",
        mes: "",
        anio: "",
        cvv: "",
      });
    } else {
      setNewMetodoPago({ ...newMetodoPago, [name]: value });
    }
  };

  const handleAddMetodoPago = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");
    setFormSuccess("");
    try {
      if (!newMetodoPago.tipo)
        throw new Error("Debe seleccionar un método de pago.");
      
      let payload = {
        tipo: newMetodoPago.tipo,
        proveedor: newMetodoPago.proveedor,
      };
      
      // Si es tarjeta, agregar datos adicionales
      if (newMetodoPago.tipo === "TARJETA") {
        if (!newMetodoPago.titular || !newMetodoPago.dni || !newMetodoPago.numero) {
          throw new Error("Complete todos los campos de la tarjeta.");
        }
        payload = {
          ...payload,
          titular: newMetodoPago.titular.trim(),
          dni: newMetodoPago.dni.trim(),
          numero: newMetodoPago.numero.replace(/\s+/g, ''),
          vencimiento: `${String(newMetodoPago.mes).padStart(2, '0')}/${newMetodoPago.anio}`,
          cvv: newMetodoPago.cvv,
        };
      }
      
      const metodoCreado = await usuarioService.MetodosDePago.create(payload);
      setMetodosPago((prev) => [...prev, metodoCreado]);
      setNewMetodoPago({ 
        tipo: "CONTRAENTREGA", 
        proveedor: "Contraentrega",
        titular: "",
        dni: "",
        numero: "",
        mes: "",
        anio: "",
        cvv: "",
      });
      metodoPagoModal.close();
      setFormSuccess("¡Método de pago agregado!");
      setTimeout(() => setFormSuccess(""), 3000);
    } catch (err) {
      setError("Error: " + err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");
    setFormSuccess("");
    
    const changedData = {};
    if (profileData.nombre !== user.nombre) changedData.nombre = profileData.nombre;
    if (profileData.apellido !== user.apellido) changedData.apellido = profileData.apellido;
    if (profileData.email !== user.email) changedData.email = profileData.email;

    if (Object.keys(changedData).length === 0) {
      setFormSuccess("No hay cambios para guardar.");
      editProfileModal.close();
      setFormLoading(false);
      return;
    }

    try {
      await usuarioService.actualizarPerfil(changedData);
      if (checkAuthStatus) await checkAuthStatus();
      editProfileModal.close();
      setFormSuccess("¡Perfil actualizado con éxito!");
      setTimeout(() => setFormSuccess(""), 3000);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Error al actualizar perfil: " + err.message);
      setProfileData({
        nombre: user.nombre || "",
        apellido: user.apellido || "",
        email: user.email || "",
      });
    } finally {
      setFormLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setFormSuccess("");
    if (passwordData.contrasenaNueva !== passwordData.confirmarContrasena) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }
    if (passwordData.contrasenaNueva.length < 6) {
      setError("La contraseña nueva debe tener al menos 6 caracteres.");
      return;
    }
    setFormLoading(true);
    try {
      await usuarioService.cambiarContrasena(
        passwordData.contrasenaActual,
        passwordData.contrasenaNueva
      );
      setPasswordData({
        contrasenaActual: "",
        contrasenaNueva: "",
        confirmarContrasena: "",
      });
      changePasswordModal.close();
      setFormSuccess("¡Contraseña cambiada con éxito!");
      setTimeout(() => setFormSuccess(""), 3000);
    } catch (err) {
      console.error("Error changing password:", err);
      setError("Error al cambiar contraseña: " + err.message);
    } finally {
      setFormLoading(false);
    }
  };

  if (authLoading) {
    return <div className="loading">Cargando...</div>;
  }
  if (!user) {
    return (
      <div className="profile-container error-message">
        Debes iniciar sesión.
      </div>
    );
  }

  return (
    <div className="profile-container">
      <h2>Mi Perfil</h2>

      {error && (
        <div className="error-message" style={{ marginBottom: "1rem" }}>
          {error}
        </div>
      )}
      {formSuccess && (
        <div className="success-message" style={{ marginBottom: "1rem" }}>
          {formSuccess}
        </div>
      )}

      {/* Información Personal */}
      <div className="profile-section">
        <div className="section-header">
          <h3>Información Personal</h3>
          <button
            onClick={() => {
              editProfileModal.toggle();
              setError("");
              setFormSuccess("");
              setProfileData({
                nombre: user.nombre || "",
                apellido: user.apellido || "",
                email: user.email || "",
              });
            }}
            className="btn-edit"
          >
            {editProfileModal.isOpen ? "Cancelar" : "✏️ Editar"}
          </button>
        </div>
        {loadingData ? (
          <p>Cargando...</p>
        ) : !editProfileModal.isOpen ? (
          <>
            <p><strong>Nombre:</strong> {user.nombre || "N/A"}</p>
            <p><strong>Apellido:</strong> {user.apellido || "N/A"}</p>
            <p><strong>Email:</strong> {user.email || "N/A"}</p>
          </>
        ) : (
          <form onSubmit={handleUpdateProfile} className="edit-form">
            <div className="form-grid-condensed">
              <input
                name="nombre"
                value={profileData.nombre}
                onChange={handleProfileChange}
                placeholder="Nombre"
              />
              <input
                name="apellido"
                value={profileData.apellido}
                onChange={handleProfileChange}
                placeholder="Apellido"
              />
              <input
                name="email"
                type="email"
                value={profileData.email}
                onChange={handleProfileChange}
                placeholder="Email"
                required
              />
            </div>
            <button type="submit" disabled={formLoading} className="btn-primary">
              {formLoading ? "Guardando..." : "Guardar Cambios"}
            </button>
          </form>
        )}
      </div>

      {/* Seguridad */}
      <div className="profile-section">
        <div className="section-header">
          <h3>Seguridad</h3>
          <button
            onClick={() => {
              changePasswordModal.toggle();
              setError("");
              setFormSuccess("");
              setPasswordData({
                contrasenaActual: "",
                contrasenaNueva: "",
                confirmarContrasena: "",
              });
            }}
            className="btn-edit"
          >
            {changePasswordModal.isOpen ? "Cancelar" : "🔑 Cambiar Contraseña"}
          </button>
        </div>
        {changePasswordModal.isOpen && (
          <form onSubmit={handleChangePassword} className="edit-form">
            <h4>Cambiar Contraseña</h4>
            <div className="form-grid-condensed">
              <input
                name="contrasenaActual"
                type="password"
                value={passwordData.contrasenaActual}
                onChange={handlePasswordChange}
                placeholder="Contraseña Actual"
                required
              />
              <input
                name="contrasenaNueva"
                type="password"
                value={passwordData.contrasenaNueva}
                onChange={handlePasswordChange}
                placeholder="Nueva Contraseña (min. 6)"
                required
                minLength={6}
              />
              <input
                name="confirmarContrasena"
                type="password"
                value={passwordData.confirmarContrasena}
                onChange={handlePasswordChange}
                placeholder="Confirmar Nueva Contraseña"
                required
              />
            </div>
            <button type="submit" disabled={formLoading} className="btn-primary">
              {formLoading ? "Guardando..." : "Actualizar Contraseña"}
            </button>
          </form>
        )}
      </div>

      {/* Historial de Pedidos */}
      <div className="profile-section">
        <h3>Historial de Pedidos</h3>
        {loadingPedidos ? (
          <p>Cargando...</p>
        ) : pedidos.length === 0 ? (
          <p>Sin pedidos.</p>
        ) : (
          <ul className="order-history-list">
            {pedidos.map((p) => (
              <li key={p.id} className="order-summary-item">
                <div className="order-summary-header">
                  <span className="order-id">#{p.id}</span>{" "}
                  <span className="order-date">{formatDate(p.fecha)}</span>
                </div>
                <div className="order-summary-body">
                  <span className={`order-status ${p.estado?.toLowerCase()}`}>{p.estado}</span>{" "}
                  <span className="order-items">{p.cantidadItems ?? "?"} items</span>{" "}
                  <span className="order-total">{formatPrice(p.total)}</span>
                </div>
                <div className="order-actions">
                  <Link 
                    to={ROUTES.PEDIDO(p.id)} 
                    className="btn-view-order"
                  >
                    👁️ Ver detalle completo
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Direcciones - Solo para usuarios no admin, o admin en modo preview */}
      {(!isAdmin || (isAdmin && isPreviewMode)) && (
        <div className="profile-section">
          <h3>Direcciones de Envío</h3>
          {loadingData ? (
            <p>Cargando...</p>
          ) : direcciones.length === 0 ? (
            <p>Sin direcciones.</p>
          ) : (
            <ul>
              {direcciones.map((d) => (
                <li key={d.id}>
                  {d.calle} {d.numero}, {d.ciudad} ({d.cp})
                </li>
              ))}
            </ul>
          )}
          <button
            onClick={() => {
              direccionModal.toggle();
              setError("");
              setFormSuccess("");
            }}
            className="btn-add"
          >
            {direccionModal.isOpen ? "Cancelar" : "➕ Agregar"}
          </button>
          {direccionModal.isOpen && (
            <form onSubmit={handleAddDireccion} className="add-form">
              <h4>Nueva Dirección</h4>
              <div className="form-grid">
                <input
                  name="calle"
                  value={newDireccion.calle}
                  onChange={handleDireccionChange}
                  placeholder="Calle"
                  required
                />
                <input
                  name="numero"
                  value={newDireccion.numero}
                  onChange={handleDireccionChange}
                  placeholder="Número"
                  required
                />
                <input
                  name="ciudad"
                  value={newDireccion.ciudad}
                  onChange={handleDireccionChange}
                  placeholder="Ciudad"
                  required
                />
                <input
                  name="cp"
                  value={newDireccion.cp}
                  onChange={handleDireccionChange}
                  placeholder="C.P."
                  required
                />
              </div>
              <button type="submit" disabled={formLoading} className="btn-primary">
                {formLoading ? "Guardando..." : "Guardar"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Métodos de Pago - Solo para usuarios no admin, o admin en modo preview */}
      {(!isAdmin || (isAdmin && isPreviewMode)) && (
        <div className="profile-section">
        <h3>Métodos de Pago</h3>
        {loadingData ? (
          <p>Cargando...</p>
        ) : metodosPago.length === 0 ? (
          <p>Sin métodos.</p>
        ) : (
          <ul>
            {metodosPago.map((m) => (
              <li key={m.id}>
                {m.tipo} - {m.proveedor}
              </li>
            ))}
          </ul>
        )}
        <button
          onClick={() => {
            metodoPagoModal.toggle();
            setError("");
            setFormSuccess("");
          }}
          className="btn-add"
        >
          {metodoPagoModal.isOpen ? "Cancelar" : "💳 Agregar"}
        </button>
        {metodoPagoModal.isOpen && (
          <form onSubmit={handleAddMetodoPago} className="add-form">
            <h4>Nuevo Método</h4>
            <div className="form-grid-condensed">
              <label>
                <span className="label">Método de Pago</span>
                <select
                  name="tipo"
                  value={newMetodoPago.tipo}
                  onChange={handleMetodoPagoChange}
                  className="input"
                  required
                >
                  <option value="CONTRAENTREGA">Contraentrega</option>
                  <option value="TARJETA">Tarjeta de Crédito/Débito</option>
                </select>
              </label>
            </div>
            
            {newMetodoPago.tipo === "TARJETA" && (
              <div className="form-grid">
                <input
                  name="titular"
                  value={newMetodoPago.titular}
                  onChange={handleMetodoPagoChange}
                  placeholder="Titular de la tarjeta"
                  required
                />
                <input
                  name="dni"
                  value={newMetodoPago.dni}
                  onChange={handleMetodoPagoChange}
                  placeholder="DNI"
                  required
                />
                <input
                  name="numero"
                  value={newMetodoPago.numero}
                  onChange={handleMetodoPagoChange}
                  placeholder="Número de tarjeta"
                  inputMode="numeric"
                  required
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    name="mes"
                    value={newMetodoPago.mes}
                    onChange={handleMetodoPagoChange}
                    placeholder="MM"
                    inputMode="numeric"
                    maxLength={2}
                    style={{ flex: 1 }}
                    required
                  />
                  <input
                    name="anio"
                    value={newMetodoPago.anio}
                    onChange={handleMetodoPagoChange}
                    placeholder="AAAA"
                    inputMode="numeric"
                    maxLength={4}
                    style={{ flex: 1 }}
                    required
                  />
                  <input
                    name="cvv"
                    value={newMetodoPago.cvv}
                    onChange={handleMetodoPagoChange}
                    placeholder="CVV"
                    inputMode="numeric"
                    maxLength={4}
                    style={{ flex: 1 }}
                    required
                  />
                </div>
              </div>
            )}
            
            <button type="submit" disabled={formLoading} className="btn-primary">
              {formLoading ? "Guardando..." : "Guardar"}
            </button>
          </form>
        )}
        </div>
      )}
    </div>
  );
};
