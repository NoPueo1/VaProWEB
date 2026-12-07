import { render, screen, fireEvent } from "@testing-library/react";
import Catalogo from "../components/Catalogo";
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
    gameplay: "/img1-gp.jpg",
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
    gameplay: "/img2-gp.jpg",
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
    gameplay: "/img3-gp.jpg",
    etiquetas: ["Horror"],
  },
];

describe("Explorador de Tienda (Pestañas, Filtros y Vista Previa)", () => {
  it("renderiza todos los juegos recibidos en la lista principal", () => {
    render(
      <Catalogo
        juegos={catalogoPrueba}
        alComprar={vi.fn()}
        alSeleccionar={vi.fn()}
      />
    );

    expect(screen.getAllByText("Cyberpunk 2099").length).toBeGreaterThan(0);
    expect(screen.getByText("Fifa 3000")).toBeInTheDocument();
    expect(screen.getByText("Enter the Frontrooms")).toBeInTheDocument();
  });

  it("filtra dinámicamente al elegir una categoría en el desplegable", () => {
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

    expect(screen.getAllByText("Fifa 3000").length).toBeGreaterThan(0);
    expect(screen.queryByText("Cyberpunk 2099")).not.toBeInTheDocument();
  });

  it("filtra por pestañas de Ofertas y Gratuitos correctamente", () => {
    render(
      <Catalogo
        juegos={catalogoPrueba}
        alComprar={vi.fn()}
        alSeleccionar={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("tab", { name: "Ofertas" }));
    expect(screen.getAllByText("Cyberpunk 2099").length).toBeGreaterThan(0);
    expect(screen.queryByText("Fifa 3000")).not.toBeInTheDocument();
    expect(screen.queryByText("Enter the Frontrooms")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Gratuitos" }));
    expect(
      screen.getAllByText("Enter the Frontrooms").length
    ).toBeGreaterThan(0);
    expect(screen.queryByText("Cyberpunk 2099")).not.toBeInTheDocument();
  });
});
