import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminPanel from "../components/admin/AdminPanel";
import type { Usuario } from "../services/api";

vi.mock("../services/api", async () => {
  const actual = await vi.importActual<typeof import("../services/api")>(
    "../services/api"
  );
  return {
    ...actual,
    obtenerJuegosApi: vi.fn().mockResolvedValue([]),
    obtenerCategoriasApi: vi.fn().mockResolvedValue([]),
    obtenerBoletasApi: vi.fn().mockResolvedValue([]),
    obtenerUsuariosApi: vi.fn().mockResolvedValue([]),
  };
});

const usuarioVendedor: Usuario = {
  id: 2,
  run: "222222222",
  nombre: "Carlos",
  apellidos: "Vargas",
  correo: "carlos.vargas@profesor.duoc.cl",
  roles: ["ROLE_VENDEDOR"],
};

const usuarioAdmin: Usuario = {
  id: 1,
  run: "111111111",
  nombre: "Administrador",
  apellidos: "Principal",
  correo: "admin@duoc.cl",
  roles: ["ROLE_ADMIN"],
};

describe("Restricciones de Acceso según Roles en el Panel (Anexo 1)", () => {
  it("Vendedor solo visualiza Productos y Órdenes / Boletas, ocultando Usuarios, Categorías y Dashboard", async () => {
    render(
      <MemoryRouter>
        <AdminPanel
          usuarioActual={usuarioVendedor}
          alCerrarSesion={vi.fn()}
          alActualizarCatalogo={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(await screen.findByText("Panel de Vendedor")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Productos" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Órdenes / Boletas" })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Usuarios" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Categorías" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "+ Agregar Nuevo Juego" })
    ).not.toBeInTheDocument();
  });

  it("Administrador visualiza acceso completo a todos los módulos del sistema", async () => {
    render(
      <MemoryRouter>
        <AdminPanel
          usuarioActual={usuarioAdmin}
          alCerrarSesion={vi.fn()}
          alActualizarCatalogo={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Panel de Administración")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Órdenes / Boletas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Productos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Categorías" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Usuarios" })).toBeInTheDocument();
  });
});
