// Contextos de los que depende el arranque de la tienda:
// sesion (auth), catalogo de productos y categorias.
import { useAuth } from "../../context/AuthContext.jsx";
import { useProductos } from "../../context/ProductContext.jsx";
import { useCategorias } from "../../context/CategoryContext.jsx";

// Envuelve la app y decide que mostrar segun el estado de la carga inicial:
// pantalla de error, spinner de carga o el contenido normal (children).
export default function ConnectionBoundary({ children }) {
  const auth = useAuth(),
    productos = useProductos(),
    categorias = useCategorias();

  // Primer error disponible (productos tiene prioridad sobre categorias).
  const problem = productos.error || categorias.error;

  // Caso 1: la carga inicial fallo y aun no hay datos.
  // Se bloquea toda la pantalla y se ofrece reintentar.
  if ((!productos.listo || !categorias.listo) && problem)
    return (
      <section className="container result-card card" role="alert">
        <p className="eyebrow">VOLVEMOS EN UN MOMENTO</p>
        <h1>No pudimos cargar la tienda</h1>
        <p>{problem}</p>
        <button
          onClick={() => {
            // Vuelve a pedir ambos recursos; el .catch vacio evita errores
            // sin manejar, ya que el error ya queda guardado en el contexto.
            productos.recargar().catch(() => {});
            categorias.recargar().catch(() => {});
          }}
        >
          Volver a intentar
        </button>
      </section>
    );

  // Caso 2: todavia se esta cargando (sesion, productos o categorias).
  // Muestra un spinner para no renderizar la tienda a medias.
  if (!auth.ready || !productos.listo || !categorias.listo)
    return (
      <section className="container session-status" role="status">
        <span className="session-spinner" />
        Preparando tu tienda…
      </section>
    );

  // Caso 3: todo cargado. Se muestra la app; si hay errores posteriores
  // (por ejemplo al recargar), salen como avisos arriba sin tapar el contenido.
  return (
    <>
      {/* Error de sesion */}
      {auth.error && (
        <div className="container alert alert-error" role="alert">
          {auth.error}
        </div>
      )}
      {/* Error de productos o categorias */}
      {problem && (
        <div className="container alert alert-error" role="alert">
          {problem}
        </div>
      )}
      {children}
    </>
  );
}
