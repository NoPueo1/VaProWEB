import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../components/Login";
import Contacto from "../components/Contacto";

describe("Pruebas de Gestión de Estado (state) y Renderizado Condicional en Formularios", () => {
  it("Login actualiza su estado al escribir y muestra error condicional solo ante datos inválidos", () => {
    render(
      <MemoryRouter>
        <Login alIniciarSesionExitoso={vi.fn()} />
      </MemoryRouter>
    );

    // Inicialmente no existe ningún mensaje de alerta de error
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    const inputCorreo = screen.getByLabelText("Correo Institucional") as HTMLInputElement;
    const inputPass = screen.getByLabelText("Contraseña") as HTMLInputElement;

    fireEvent.change(inputCorreo, { target: { value: "usuario@hotmail.com" } });
    fireEvent.change(inputPass, { target: { value: "1234" } });

    expect(inputCorreo.value).toBe("usuario@hotmail.com");
    expect(inputPass.value).toBe("1234");

    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    // Renderizado condicional: aparece el mensaje de error contextual
    expect(screen.getByRole("alert")).toHaveTextContent(
      "El correo debe ser institucional"
    );
  });

  it("Contacto valida correo institucional, actualiza contador y muestra confirmación al enviar datos válidos", () => {
    render(<Contacto />);

    const inputNombre = screen.getByLabelText("Nombre completo");
    const inputCorreo = screen.getByLabelText("Correo institucional");
    const selectAsunto = screen.getByLabelText("Motivo del contacto");
    const textareaComentario = screen.getByLabelText("Comentario");

    fireEvent.change(inputNombre, { target: { value: "Agustín Vásquez" } });
    fireEvent.change(inputCorreo, { target: { value: "invalido@yahoo.com" } });
    fireEvent.change(selectAsunto, { target: { value: "soporte" } });
    fireEvent.change(textareaComentario, { target: { value: "Consulta de prueba" } });

    expect(screen.getByText("18/500")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enviar Mensaje" }));
    expect(screen.getByRole("alert")).toHaveTextContent("@duoc.cl");

    // Corregimos el correo a uno institucional válido
    fireEvent.change(inputCorreo, { target: { value: "agustin@duoc.cl" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar Mensaje" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Mensaje enviado con éxito"
    );
  });
});
