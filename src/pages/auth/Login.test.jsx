// Pruebas del formulario de inicio de sesion (componente Login).
// Se ejecutan con Vitest: "npx vitest run src/pages/auth/Login".

// describe/it/expect/beforeEach/vi son las herramientas de Vitest:
//   describe = agrupa pruebas, it = una prueba, expect = verificacion,
//   beforeEach = se ejecuta antes de cada prueba, vi = crea funciones espia (mocks).
import { describe, it, expect, beforeEach, vi } from "vitest";
// Testing Library simula lo que haria una persona en pantalla:
//   fireEvent = escribir/hacer clic, screen = buscar elementos,
//   waitFor = esperar a que algo asincrono ocurra (ej. la respuesta del servidor).
import { fireEvent, screen, waitFor } from "@testing-library/react";
// Ayudantes propios (src/test/render.jsx):
//   renderTienda = dibuja el componente con todos los contextos (auth, carrito, rutas...),
//   sembrar = carga datos de prueba en el "servidor falso",
//   Probe = componente invisible que expone el estado de la app en la variable "api".
import { renderTienda, sembrar, Probe, api } from "../../test/render.jsx";
// El componente que se esta probando.
import Login from "./Login.jsx";

describe("Login", () => {
  // Antes de cada prueba se vuelve a cargar el mismo catalogo base, asi las pruebas
  // no dependen unas de otras.
  beforeEach(() => sembrar());

  // Caso 1 (camino de error): credenciales que no existen.
  it("UI08 login informa credenciales inválidas", async () => {
    // Dibuja el formulario de Login dentro de la tienda.
    await renderTienda(<Login />);
    // Escribe un correo que no esta registrado.
    fireEvent.change(screen.getByLabelText("Correo Electrónico"), {
      target: { value: "no@example.com" },
    });
    // Escribe una contrasena incorrecta.
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "mala" },
    });
    // Hace clic en el boton "Ingresar".
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    // Espera a que aparezca el mensaje de estado (role="status") y comprueba
    // que diga que los datos son "incorrectos".
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("incorrectos"),
    );
  });

  // Caso 2 (camino feliz): el cliente demo entra y el modal se cierra.
  it("UI09 cliente demo puede iniciar sesión y cierra el modal", async () => {
    // Funcion espia: registra si el Login la llama al terminar bien.
    const cerrar = vi.fn();
    await renderTienda(
      <>
        {/* "modal" hace que Login se comporte como ventana emergente;
            onSuccess es lo que debe llamar al iniciar sesion con exito. */}
        <Login modal onSuccess={cerrar} />
        {/* Probe deja el estado de autenticacion accesible en "api.auth". */}
        <Probe />
      </>,
    );
    // Completa el formulario con las credenciales del cliente de demostracion.
    fireEvent.change(screen.getByLabelText("Correo Electrónico"), {
      target: { value: "cliente@duoc.cl" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "Cliente123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    // Espera a que Login llame a onSuccess (es decir, que se cierre el modal).
    await waitFor(() => expect(cerrar).toHaveBeenCalled());
    // Verifica que la sesion quedo iniciada con el rol correcto.
    expect(api.auth.usuario.rol).toBe("cliente");
  });
});
