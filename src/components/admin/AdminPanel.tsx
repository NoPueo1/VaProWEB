import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  esAdmin,
  etiquetaRol,
  obtenerBoletasApi,
  obtenerJuegosApi,
  obtenerUsuariosApi,
  tieneAccesoPanel,
  type Usuario,
} from "../../services/api";
import { formatoPesos } from "../../services/validations";
import MantenedorBoletas from "./MantenedorBoletas";
import MantenedorJuegos from "./MantenedorJuegos";
import MantenedorUsuarios from "./MantenedorUsuarios";

type SeccionPanel = "inicio" | "ordenes" | "juegos" | "usuarios";

interface Props {
  usuarioActual: Usuario | null;
  alCerrarSesion: () => void;
  alActualizarCatalogo: () => void;
}

function AdminPanel({
  usuarioActual,
  alCerrarSesion,
  alActualizarCatalogo,
}: Props) {
  const navigate = useNavigate();
  const autorizado = tieneAccesoPanel(usuarioActual);
  const administrador = esAdmin(usuarioActual);

  const [seccion, setSeccion] = useState<SeccionPanel>(
    administrador ? "inicio" : "juegos"
  );

  const [resumen, setResumen] = useState({
    totalJuegos: 0,
    criticos: 0,
    totalOrdenes: 0,
    ventasTotales: 0,
    totalUsuarios: 0,
  });

  useEffect(() => {
    if (!autorizado) {
      navigate("/login");
    }
  }, [autorizado, navigate]);

  useEffect(() => {
    if (!autorizado || !administrador || seccion !== "inicio") return;
    let activo = true;

    Promise.all([
      obtenerJuegosApi().catch(() => []),
      obtenerBoletasApi().catch(() => []),
      obtenerUsuariosApi().catch(() => []),
    ]).then(([juegos, boletas, usuarios]) => {
      if (!activo) return;
      setResumen({
        totalJuegos: juegos.length,
        criticos: juegos.filter((j) => j.stock <= j.stockCritico).length,
        totalOrdenes: boletas.length,
        ventasTotales: boletas.reduce((acc, b) => acc + b.total, 0),
        totalUsuarios: usuarios.length,
      });
    });

    return () => {
      activo = false;
    };
  }, [autorizado, administrador, seccion]);

  if (!autorizado || !usuarioActual) {
    return null;
  }

  const cambiarSeccion = (nueva: SeccionPanel) => {
    if (!administrador && nueva !== "juegos" && nueva !== "ordenes") {
      setSeccion("juegos");
      return;
    }
    setSeccion(nueva);
  };

  const seccionActiva: SeccionPanel =
    !administrador && seccion !== "juegos" && seccion !== "ordenes"
      ? "juegos"
      : seccion;

  const rolPrincipal = usuarioActual.roles[0] || "ROLE_CLIENTE";

  return (
    <section className="my-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 border-bottom pb-2">
        <div>
          <h2 className="text-white fw-bold mb-0">
            {administrador ? "Panel de Administración" : "Panel de Vendedor"}
          </h2>
          <small className="text-white-50">
            {usuarioActual.nombre} {usuarioActual.apellidos} (
            {etiquetaRol(rolPrincipal)})
          </small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-light btn-sm"
            onClick={() => navigate("/")}
          >
            Volver a la Tienda
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={alCerrarSesion}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      <div className="row">
        <aside className="col-12 col-md-3 mb-4">
          <nav
            className="card card-admin rounded-3"
            aria-label="Menú del panel administrativo"
          >
            <div className="card-header card-header-morado fw-bold text-white">
              Menú Administración
            </div>
            <div className="list-group list-group-flush list-group-admin">
              {administrador && (
                <button
                  type="button"
                  className={`list-group-item list-group-item-action ${
                    seccionActiva === "inicio" ? "active" : ""
                  }`}
                  onClick={() => cambiarSeccion("inicio")}
                >
                  Inicio Panel
                </button>
              )}

              <button
                type="button"
                className={`list-group-item list-group-item-action ${
                  seccionActiva === "ordenes" ? "active" : ""
                }`}
                onClick={() => cambiarSeccion("ordenes")}
              >
                Órdenes / Boletas
              </button>

              <button
                type="button"
                className={`list-group-item list-group-item-action ${
                  seccionActiva === "juegos" ? "active" : ""
                }`}
                onClick={() => cambiarSeccion("juegos")}
              >
                Productos
              </button>

              {administrador && (
                <button
                  type="button"
                  className={`list-group-item list-group-item-action ${
                    seccionActiva === "usuarios" ? "active" : ""
                  }`}
                  onClick={() => cambiarSeccion("usuarios")}
                >
                  Usuarios
                </button>
              )}

              <button
                type="button"
                className="list-group-item list-group-item-action"
                onClick={() => navigate("/")}
              >
                Volver a la Tienda
              </button>
            </div>
          </nav>
        </aside>

        <div className="col-12 col-md-9">
          {seccionActiva === "inicio" && administrador && (
            <>
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <div className="card card-admin p-3 h-100">
                    <small className="text-white-50 text-uppercase fw-bold">
                      Órdenes Registradas
                    </small>
                    <h3 className="fw-bold text-white my-1">
                      {resumen.totalOrdenes}
                    </h3>
                    <small className="text-warning fw-bold">
                      Total ventas: {formatoPesos(resumen.ventasTotales)}
                    </small>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="card card-admin p-3 h-100">
                    <small className="text-white-50 text-uppercase fw-bold">
                      Juegos en Catálogo
                    </small>
                    <h3 className="fw-bold text-white my-1">
                      {resumen.totalJuegos}
                    </h3>
                    <small
                      className={
                        resumen.criticos > 0
                          ? "text-danger fw-bold"
                          : "text-white-50"
                      }
                    >
                      Stock crítico: {resumen.criticos}
                    </small>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="card card-admin p-3 h-100">
                    <small className="text-white-50 text-uppercase fw-bold">
                      Usuarios Registrados
                    </small>
                    <h3 className="fw-bold text-white my-1">
                      {resumen.totalUsuarios}
                    </h3>
                    <small className="text-white-50">Cuentas en PostgreSQL</small>
                  </div>
                </div>
              </div>

              <div className="row g-4">
                <div className="col-12 col-md-4">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h5 className="fw-bold text-white mb-2">Órdenes</h5>
                    <p className="text-white-50 small mb-4">
                      Consulta las boletas emitidas y el detalle de cada compra.
                    </p>
                    <button
                      type="button"
                      className="btn btn-morado w-100 mt-auto py-2"
                      onClick={() => cambiarSeccion("ordenes")}
                    >
                      Ver Órdenes
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h5 className="fw-bold text-white mb-2">Productos</h5>
                    <p className="text-white-50 small mb-4">
                      Agrega, edita o elimina videojuegos del catálogo.
                    </p>
                    <button
                      type="button"
                      className="btn btn-morado w-100 mt-auto py-2"
                      onClick={() => cambiarSeccion("juegos")}
                    >
                      Gestionar Juegos
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h5 className="fw-bold text-white mb-2">Usuarios</h5>
                    <p className="text-white-50 small mb-4">
                      Administra cuentas, roles y datos de clientes.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-light w-100 mt-auto py-2"
                      onClick={() => cambiarSeccion("usuarios")}
                    >
                      Gestionar Usuarios
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {seccionActiva === "ordenes" && <MantenedorBoletas />}

          {seccionActiva === "juegos" && (
            <MantenedorJuegos
              alActualizarCatalogo={alActualizarCatalogo}
              soloLectura={!administrador}
            />
          )}

          {seccionActiva === "usuarios" && administrador && (
            <MantenedorUsuarios correoActual={usuarioActual.correo} />
          )}
        </div>
      </div>
    </section>
  );
}

export default AdminPanel;
