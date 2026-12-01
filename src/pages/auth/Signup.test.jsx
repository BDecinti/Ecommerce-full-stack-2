// Pruebas del formulario de registro (componente Signup).

// Herramientas de Vitest: describe agrupa, it es una prueba, expect verifica,
// beforeEach se ejecuta antes de cada prueba.
import { describe, it, expect, beforeEach } from "vitest";
// screen permite buscar elementos en la pagina simulada.
import { screen } from "@testing-library/react";
// renderTienda dibuja el componente con todos los contextos de la app;
// sembrar carga datos de prueba en el servidor falso.
import { renderTienda, sembrar } from "../../test/render.jsx";
// El componente que se esta probando.
import Signup from "./Signup.jsx";

describe("Signup", () => {
  // Datos limpios antes de cada prueba.
  beforeEach(() => sembrar());

  // Regla de seguridad: quien se registra desde la web publica no debe poder
  // elegir ser administrador.
  it("UI10 registro público no ofrece rol administrador", async () => {
    await renderTienda(<Signup />);
    // queryByLabelText devuelve null si no existe el campo "Tipo de Usuario"
    // (el selector de rol), que es justo lo que se espera.
    expect(screen.queryByLabelText("Tipo de Usuario")).toBeNull();
  });
});
