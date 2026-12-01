import { useState } from "react";
import { Link } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { useCart } from "../../context/CartContext.jsx";
import useTitulo from "../../hooks/useTitulo.js";
import { formatearPrecio } from "../../data/productos.js";
import ProductImage from "../../components/products/ProductImage.jsx";
import "../../styles/base/styles.css";

export default function Cart() {
  useTitulo("MiTienda - Carrito");
  const { carrito, cambiarCantidad, eliminar, vaciar, cantidadTotal, total } =
    useCart();

  // Producto que el usuario quiere eliminar y está pendiente de confirmación (null = diálogo cerrado)
  const [porEliminar, setPorEliminar] = useState(null);

  const confirmarEliminacion = () => {
    eliminar(porEliminar.id);
    setPorEliminar(null);
  };

  return (
    <>
      <section className="page-header">
        <h1>Carrito de compra</h1>
        <p>Productos seleccionados.</p>
      </section>
      <section className="container card">
        <div id="carrito-lista">
          {carrito.length === 0 ? (
            <p className="carrito-vacio">
              Tu carrito está vacío. <Link to="/products">Ver productos</Link>
            </p>
          ) : (
            carrito.map((item) => (
              <div className="carrito-item" key={item.id}>
                <ProductImage src={item.imagen} alt={item.nombre} />
                <div className="carrito-item-info">
                  <h3>{item.nombre}</h3>
                  <p className="descripcion-producto">
                    {item.descripcion || ""}
                  </p>
                  <p>Precio unitario: {formatearPrecio(item.precio)}</p>
                </div>
                <div className="carrito-item-cantidad">
                  <button
                    aria-label={`Quitar una unidad de ${item.nombre}`}
                    onClick={() => cambiarCantidad(item.id, -1)}
                  >
                    -
                  </button>
                  <span>{item.cantidad}</span>
                  <button
                    aria-label={`Añadir una unidad de ${item.nombre}`}
                    disabled={item.cantidad >= item.stock}
                    onClick={() => cambiarCantidad(item.id, 1)}
                  >
                    +
                  </button>
                </div>
                <p className="carrito-item-subtotal">
                  {formatearPrecio(item.precio * item.cantidad)}
                </p>
                <button
                  className="btn-danger"
                  onClick={() => setPorEliminar(item)}
                >
                  Eliminar
                </button>
              </div>
            ))
          )}
        </div>
        <div className="carrito-resumen">
          <span>Total ({cantidadTotal} productos):</span>
          <span className="carrito-total">{formatearPrecio(total)}</span>
        </div>
        <div className="actions">
          <button
            disabled={!carrito.length}
            className="btn-danger"
            onClick={vaciar}
          >
            Vaciar carrito
          </button>
          <Link className="btn btn-secondary" to="/products">
            Seguir comprando
          </Link>
          {carrito.length > 0 && (
            <Link className="btn btn-primary" to="/checkout">
              Ir a pagar
            </Link>
          )}
        </div>
      </section>

      <ConfirmDialog
        abierto={porEliminar !== null}
        titulo="¿Eliminar producto?"
        mensaje={`¿Estás seguro de que quieres eliminar "${porEliminar?.nombre}" del carrito?`}
        textoConfirmar="Sí, eliminar"
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setPorEliminar(null)}
      />
    </>
  );
}
