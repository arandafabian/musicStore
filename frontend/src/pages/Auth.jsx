import { useState } from "react";
import { useDispatch } from "react-redux";
import { signIn, signUp, clearError } from "../store/slice/authSlice";
import { fetchCart } from "../store/slice/cartSlice";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks";
import { ROUTES } from "../constants";

export const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const dispatch = useDispatch();
  const { loading, error: authError } = useAuth();
  const navigate = useNavigate(); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    dispatch(clearError());

    try {
      const result = isLogin
        ? await dispatch(signIn({ email, password })).unwrap()
        : await dispatch(signUp({ nombre, apellido, email, password })).unwrap();

      if (result) {
        if (!isLogin) {
          console.log("🎉 Registro exitoso! Data recibida:", result);
          setSuccess("¡Registro exitoso! Entrando a la aplicación...");
          setEmail("");
          setPassword("");
          setNombre("");
          setApellido("");
          // Cargar carrito para usuarios normales
          if (result.rol !== "ROLE_ADMIN") {
            await dispatch(fetchCart());
          }
        } else {
          console.log("✅ Login exitoso");
          // Cargar carrito para usuarios normales
          if (result.rol !== "ROLE_ADMIN") {
            await dispatch(fetchCart());
          }
          navigate(ROUTES.CATALOGO);
        }
      }
    } catch (err) {
      console.error(err);
      setError(err || "Ocurrió un error. Por favor intenta de nuevo.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isLogin ? "Iniciar Sesión" : "Registrarse"}</h2>
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-group">
                <label htmlFor="nombre">Nombre</label>
                <input
                  id="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required={!isLogin}
                  placeholder="Tu nombre"
                />
              </div>
              <div className="form-group">
                <label htmlFor="apellido">Apellido</label>
                <input
                  id="apellido"
                  type="text"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  required={!isLogin}
                  placeholder="Tu apellido"
                />
              </div>
            </>
          )}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="tu@email.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              minLength={6}
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading
              ? "Cargando..."
              : isLogin
              ? "Iniciar Sesión"
              : "Registrarse"}
          </button>
        </form>
        <button
          className="btn-link"
          onClick={() => {
            setIsLogin(!isLogin);
            setError("");
            setSuccess("");
            setEmail("");
            setPassword("");
            setNombre("");
            setApellido("");
          }}
        >
          {isLogin
            ? "¿No tienes cuenta? Regístrate"
            : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
      </div>
    </div>
  );
};
