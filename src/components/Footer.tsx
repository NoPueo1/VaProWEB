import { Link } from "react-router-dom";
import { PAGINAS } from "../data/Paginas";
import { esAdmin, tieneAccesoPanel, type Usuario } from "../services/api";

interface Props {
  usuarioActual: Usuario | null;
  alAbrirCarrito?: () => void;
}

function Footer({ usuarioActual, alAbrirCarrito }: Props) {
  const textoPanel = esAdmin(usuarioActual)
    ? "Panel Administrador"
    : "Panel Vendedor";

  return (
    <footer className="py-5 mt-auto">
      <div className="container">
        <div className="row g-4 justify-content-between">
          <div className="col-12 col-md-6 col-lg-5">
            <Link
              to="/"
              className="d-flex align-items-center mb-3 text-decoration-none brand-container"
            >
              <img
                src="/Assets/logo.png"
                alt="Logo Vapro"
                className="footer-logo-img me-2"
              />
              <img
                src="/Assets/logo-letras.png"
                alt="VaPro"
                className="footer-text-img"
              />
            </Link>
            <p className="text-light mb-2">
              &copy; 2026 Provoste-Vasquez Corporation. Todos los derechos reservados.
            </p>
            <p className="text-white-50 small mb-0">
              Todos los juegos en venta siguen las normativas vigentes en la legislación chilena.
            </p>
          </div>

          <nav
            className="col-12 col-md-5 col-lg-4"
            aria-label="Enlaces del pie de página"
          >
            <h5 className="text-white">Enlaces del Sitio</h5>
            <ul className="nav flex-column">
              {PAGINAS.map((pag) => (
                <li key={pag.ruta} className="nav-item mb-2">
                  <Link
                    to={pag.ruta}
                    className="nav-link p-0 text-light bg-transparent border-0 text-start"
                  >
                    {pag.nombre}
                  </Link>
                </li>
              ))}
              <li className="nav-item mb-2">
                <button
                  type="button"
                  className="nav-link p-0 text-light bg-transparent border-0 text-start"
                  onClick={alAbrirCarrito}
                >
                  Carrito de Compras
                </button>
              </li>
              {tieneAccesoPanel(usuarioActual) && (
                <li className="nav-item mb-2">
                  <Link
                    to="/admin"
                    className="nav-link p-0 text-light fw-bold bg-transparent border-0 text-start"
                  >
                    {textoPanel}
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
