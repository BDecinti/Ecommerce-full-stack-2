import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";

// Hook reutilizable que carga una lista desde la API (GET a `path`) y expone su estado.
// Lo usan los contextos de productos, categorias, pedidos y usuarios.
//   path    -> endpoint a consultar (ej. "/productos").
//   enabled -> si es false no se hace la peticion (ej. solo admin ve usuarios).
//   scope   -> solo sirve para volver a pedir los datos cuando cambia
//              (ej. al iniciar o cerrar sesion), aunque path no cambie.
export function useApiList(path, enabled = true, scope = "public") {
  const [items, setItems] = useState([]), // datos recibidos
    [loading, setLoading] = useState(enabled), // hay una peticion en curso
    [loaded, setLoaded] = useState(false), // ya llegaron datos al menos una vez
    [error, setError] = useState(""); // mensaje del ultimo error

  // Recarga manual (la usa, por ejemplo, el boton "Volver a intentar").
  // A diferencia del efecto de abajo, relanza el error para que quien la llame
  // pueda reaccionar con su propio .catch.
  const reload = useCallback(async () => {
    if (!enabled) return [];
    setLoading(true);
    setError("");
    try {
      const data = await api(path);
      setItems(data);
      setLoaded(true);
      return data;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [path, enabled, scope]);

  // Carga automatica: corre al montar el componente y cada vez que cambian
  // path, enabled o scope.
  useEffect(() => {
    // Bandera para ignorar respuestas viejas: si el efecto se limpia antes de
    // que llegue la respuesta (cambio de dependencias o desmontaje), no se
    // actualiza el estado con datos que ya no corresponden.
    let active = true;

    // Se reinicia el estado antes de pedir los datos de nuevo.
    setItems([]);
    setLoaded(false);
    setError("");
    setLoading(enabled);

    if (enabled)
      api(path)
        .then((data) => {
          if (active) {
            setItems(data);
            setLoaded(true);
          }
        })
        .catch((e) => {
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });

    // Limpieza: marca este efecto como obsoleto.
    return () => {
      active = false;
    };
  }, [path, enabled, scope]);

  // setItems se expone para que los contextos actualicen la lista al
  // crear, editar o eliminar sin volver a pedirla completa.
  return { items, setItems, loading, loaded, error, reload };
}
