import { Link, useLocation } from "react-router-dom";
import { PAGINAS } from "../data/Paginas";
import { esAdmin, tieneAccesoPanel, type Usuario } from "../services/api";
import Boton from "./Boton";
import Insignia from "./Insignia";

interface Props {
  cantidadCarrito?: number;
  alAbrirCarrito?: () => void;
  usuarioActual: Usuario | null;
  alCerrarSesion: () => void;
}

function Navbar({
  cantidadCarrito = 0,
  alAbrirCarrito,
  usuarioActual,
  alCerrarSesion,
}: Props) {
  const { pathname } = useLocation();
  const mostrarPanel = tieneAccesoPanel(usuarioActual);
  const textoPanel = esAdmin(usuarioActual) ? "Panel Admin" : "Panel Vendedor";

  return (
    <header className="py-3 mb-4">
      <nav
        className="container-fluid d-flex flex-wrap align-items-center justify-content-center justify-content-lg-between gap-2"
        aria-label="Navegación principal"
      >
        <div>
          <Link
            to="/"
            className="d-inline-flex align-items-center text-decoration-none brand-container"
          >
            <img
              src="/Assets/logo.png"
              alt="Logo Vapro"
              className="brand-logo-img me-2"
            />
            <img
              src="/Assets/logo-letras.png"
              alt="VaPro"
              className="brand-text-img"
            />
          </Link>
        </div>

        <ul className="nav justify-content-center">
          {PAGINAS.map((pag) => (
            <li key={pag.ruta} className="nav-item">
              <Link
                to={pag.ruta}
                className={`nav-link px-2 ${
                  pathname === pag.ruta ? "fw-bold text-white active" : "text-light"
                }`}
              >
                {pag.nombre}
              </Link>
            </li>
          ))}
        </ul>

        <div className="d-flex flex-wrap align-items-center justify-content-end gap-2">
          <Boton
            clase="btn btn-outline-light position-relative"
            alHacerClick={alAbrirCarrito}
          >
            Carrito
            {cantidadCarrito > 0 && (
              <Insignia clase="badge bg-danger ms-2">
                {cantidadCarrito}
              </Insignia>
            )}
          </Boton>

          {!usuarioActual ? (
            <div className="d-inline-flex align-items-center gap-2">
              <Link
                to="/login"
                className={`btn btn-outline-light ${
                  pathname === "/login" ? "active" : ""
                }`}
              >
                Iniciar Sesión
              </Link>
              <Link
                to="/registro"
                className={`btn btn-morado ${
                  pathname === "/registro" ? "active" : ""
                }`}
              >
                Registrarse
              </Link>
            </div>
          ) : (
            <div className="d-inline-flex flex-wrap align-items-center gap-2">
              <span className="text-light small">
                Hola, <strong>{usuarioActual.nombre}</strong>
              </span>
              {mostrarPanel && (
                <Link
                  to="/admin"
                  className={`btn btn-sm btn-outline-info fw-bold ${
                    pathname === "/admin" ? "active" : ""
                  }`}
                >
                  {textoPanel}
                </Link>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={alCerrarSesion}
              >
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
