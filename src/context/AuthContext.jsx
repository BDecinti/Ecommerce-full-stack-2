import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// Funciones de la capa de red: api (peticiones), login/logout, refreshSession
// (restaura la sesion) y observeSession (avisa cuando la sesion cambia).
import {
  api,
  login,
  logout,
  refreshSession,
  observeSession,
} from "../services/api.js";

// Contexto de autenticacion: guarda quien esta logueado y las acciones de sesion.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null), // usuario logueado (null si no hay)
    [ready, setReady] = useState(false), // ya se intento restaurar la sesion
    [error, setError] = useState(""), // ultimo error de sesion
    [sesionCerrada, setSesionCerrada] = useState(false); // el usuario cerro sesion a proposito

  // Se ejecuta una sola vez al arrancar la app.
  useEffect(() => {
    // Limpia claves de versiones antiguas que guardaban datos en localStorage;
    // ahora esos datos vienen del backend.
    for (const key of [
      "usuarioLogueado",
      "usuarios",
      "productos",
      "productosVersion",
      "categorias",
      "categoriasVersion",
      "pedidos",
    ])
      localStorage.removeItem(key);

    // Bandera para no actualizar el estado si el componente ya se desmonto.
    let active = true;

    // Se suscribe a los cambios de sesion (login, logout, sesion expirada)
    // para mantener `usuario` sincronizado.
    const stop = observeSession((session) => {
      if (active) {
        setUsuario(session?.usuario ?? null);
        if (session) setSesionCerrada(false);
      }
    });

    // Intenta restaurar la sesion existente. Un 401 es normal (nadie logueado),
    // cualquier otro error se muestra. Al terminar, ready = true en ambos casos:
    // asi ConnectionBoundary sabe que ya puede mostrar la tienda.
    refreshSession()
      .catch((e) => {
        if (active && e.status !== 401) setError(e.message);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    // Limpieza: deja de escuchar la sesion al desmontar.
    return () => {
      active = false;
      stop();
    };
  }, []);

  // Inicia sesion. El email se normaliza (sin espacios y en minusculas).
  // Si falla, guarda el error y lo relanza para que el formulario lo maneje.
  const iniciarSesion = async (email, password) => {
    setError("");
    try {
      const session = await login(email.trim().toLowerCase(), password);
      setUsuario(session.usuario);
      setSesionCerrada(false);
      return session.usuario;
    } catch (e) {
      setError(e.message);
      throw e;
    }
  };

  // Crea una cuenta nueva. `anonymous: true` indica que la peticion va sin
  // sesion. No lanza error: devuelve { ok, error } para que el formulario decida.
  const registrar = async ({ nombre, email, password }) => {
    try {
      await api("/auth/registro", {
        method: "POST",
        body: {
          nombre: nombre.trim(),
          email: email.trim().toLowerCase(),
          password,
        },
        anonymous: true,
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  };

  // Cierra la sesion en el backend y, si sale bien, limpia el estado y vuelve al inicio.
  // Devuelve true o false segun el resultado.
  const cerrarSesion = async () => {
    try {
      await logout();
      setSesionCerrada(true);
      setUsuario(null);
      setError("");
      navigate("/");
      return true;
    } catch {
      setError(
        "No se pudo cerrar la sesión. Comprueba la conexión e inténtalo nuevamente.",
      );
      return false;
    }
  };

  // Vuelve a pedir los datos del usuario actual (por ejemplo tras editar el perfil).
  const actualizarPerfil = async () => {
    const datos = await api("/auth/me");
    setUsuario(datos);
    return datos;
  };

  // Todo lo que publica el contexto para el resto de la app.
  return (
    <AuthContext.Provider
      value={{
        usuario,
        ready,
        error,
        sesionCerrada,
        iniciarSesion,
        registrar,
        cerrarSesion,
        actualizarPerfil,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook para leer el contexto desde cualquier componente: const { usuario } = useAuth();
export const useAuth = () => useContext(AuthContext);
