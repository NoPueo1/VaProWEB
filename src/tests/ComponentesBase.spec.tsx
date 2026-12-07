import { render, screen, fireEvent } from "@testing-library/react";
import Boton from "../components/Boton";
import Alerta from "../components/Alerta";
import TarjetaJuego from "../components/TarjetaJuego";
import type { Juego } from "../services/api";

const juegoBase: Juego = {
  id: 1,
  codigo: "CP2099",
  nombre: "Cyberpunk 2099",
  descripcion: "RPG futurista en mundo abierto.",
  precio: 29990,
  precioNormal: 39990,
  stock: 15,
  stockCritico: 5,
  categoria: "Acción",
  imagen: "/Assets/juegos/cyberpunk2099.png",
  gameplay: "/Assets/juegos/galeria/cyberpunk2099-gameplay.jpg",
  etiquetas: ["Acción", "RPG"],
};

describe("Pruebas de Propiedades (props) y Eventos en Componentes Base", () => {
  it("Boton recibe correctamente su etiqueta y ejecuta onClick al hacer clic", () => {
    const manejarClick = vi.fn();
    render(<Boton alHacerClick={manejarClick}>Añadir al Carrito</Boton>);

    const boton = screen.getByRole("button", { name: "Añadir al Carrito" });
    expect(boton).toBeInTheDocument();
    expect(boton).not.toBeDisabled();

    fireEvent.click(boton);
    expect(manejarClick).toHaveBeenCalledTimes(1);
  });

  it("Boton deshabilitado impide su activación", () => {
    const manejarClick = vi.fn();
    render(
      <Boton deshabilitado alHacerClick={manejarClick}>
        Sin stock
      </Boton>
    );

    const boton = screen.getByRole("button", { name: "Sin stock" });
    expect(boton).toBeDisabled();
  });

  it("Alerta renderiza su mensaje y ejecuta cierre condicional", () => {
    const cerrar = vi.fn();
    render(
      <Alerta tipo="danger" alCerrar={cerrar}>
        Error de validación
      </Alerta>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Error de validación");
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(cerrar).toHaveBeenCalledTimes(1);
  });

  it("TarjetaJuego muestra insignia de descuento y dispara evento alComprar", () => {
    const onComprar = vi.fn();
    const onSeleccionar = vi.fn();

    render(
      <TarjetaJuego
        juego={juegoBase}
        alComprar={onComprar}
        alSeleccionar={onSeleccionar}
      />
    );

    expect(screen.getByText("Cyberpunk 2099")).toBeInTheDocument();
    expect(screen.getByText("-25%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Comprar" }));
    expect(onComprar).toHaveBeenCalledWith(juegoBase);
  });

  it("TarjetaJuego muestra GRATIS cuando precio es 0 y deshabilita compra si stock es 0", () => {
    render(
      <TarjetaJuego
        juego={{ ...juegoBase, precio: 0, precioNormal: 0, stock: 0 }}
      />
    );

    expect(screen.getByText("GRATIS")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Agotado" })).toBeDisabled();
  });
});
