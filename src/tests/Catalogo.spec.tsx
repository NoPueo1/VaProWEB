import { render, screen, fireEvent } from "@testing-library/react";
import Catalogo from "../components/Catalogo";
import Ofertas from "../components/Ofertas";
import type { Juego } from "../services/api";

const catalogoPrueba: Juego[] = [
  {
    id: 1,
    codigo: "CP2099",
    nombre: "Cyberpunk 2099",
    descripcion: "Mundo abierto.",
    precio: 29990,
    precioNormal: 39990,
    stock: 10,
    stockCritico: 3,
    categoria: "Acción",
    imagen: "/img1.png",
    gameplay: "/img1.png",
    etiquetas: ["Acción"],
  },
  {
    id: 2,
    codigo: "F3000",
    nombre: "Fifa 3000",
    descripcion: "Fútbol.",
    precio: 59990,
    precioNormal: 59990,
    stock: 20,
    stockCritico: 5,
    categoria: "Deportes",
    imagen: "/img2.png",
    gameplay: "/img2.png",
    etiquetas: ["Deportes"],
  },
  {
    id: 3,
    codigo: "ETF100",
    nombre: "Enter the Frontrooms",
    descripcion: "Terror gratuito.",
    precio: 0,
    precioNormal: 0,
    stock: 8,
    stockCritico: 2,
    categoria: "Horror",
    imagen: "/img3.png",
    gameplay: "/img3.png",
    etiquetas: ["Horror"],
  },
];

describe("Pruebas de Renderizado de Listas y Filtros (Catálogo y Ofertas)", () => {
  it("renderiza todos los juegos del conjunto de datos recibido", () => {
    render(
      <Catalogo
        juegos={catalogoPrueba}
        alComprar={vi.fn()}
        alSeleccionar={vi.fn()}
      />
    );

    expect(screen.getByText("Cyberpunk 2099")).toBeInTheDocument();
    expect(screen.getByText("Fifa 3000")).toBeInTheDocument();
    expect(screen.getByText("Enter the Frontrooms")).toBeInTheDocument();
  });

  it("filtra dinámicamente la lista al cambiar el desplegable de categoría", () => {
    render(
      <Catalogo
        juegos={catalogoPrueba}
        alComprar={vi.fn()}
        alSeleccionar={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Filtrar por categoría"), {
      target: { value: "Deportes" },
    });

    expect(screen.getByText("Fifa 3000")).toBeInTheDocument();
    expect(screen.queryByText("Cyberpunk 2099")).not.toBeInTheDocument();
  });

  it("Ofertas muestra únicamente juegos cuyo precio actual es menor al normal o gratuitos", () => {
    render(
      <Ofertas
        juegos={catalogoPrueba}
        alComprar={vi.fn()}
        alSeleccionar={vi.fn()}
      />
    );

    expect(screen.getByText("Cyberpunk 2099")).toBeInTheDocument();
    expect(screen.getByText("Enter the Frontrooms")).toBeInTheDocument();
    expect(screen.queryByText("Fifa 3000")).not.toBeInTheDocument();
  });
});
