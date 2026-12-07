import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  esAdmin,
  etiquetaRol,
  obtenerBoletasApi,
  obtenerCategoriasApi,
  obtenerJuegosApi,
  obtenerUsuariosApi,
  tieneAccesoPanel,
  type Usuario,
} from "../../services/api";
import { formatoPesos } from "../../services/validations";
import MantenedorBoletas from "./MantenedorBoletas";
import MantenedorCategorias from "./MantenedorCategorias";
import MantenedorJuegos from "./MantenedorJuegos";
import MantenedorUsuarios from "./MantenedorUsuarios";

type SeccionPanel =
  | "dashboard"
  | "ordenes"
  | "juegos"
  | "categorias"
  | "usuarios"
  | "perfil";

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
    administrador ? "dashboard" : "juegos"
  );

  const [resumen, setResumen] = useState({
    totalJuegos: 0,
    criticos: 0,
    totalCategorias: 0,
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
    if (!autorizado || !administrador || seccion !== "dashboard") return;
    let activo = true;

    Promise.all([
      obtenerJuegosApi().catch(() => []),
      obtenerCategoriasApi().catch(() => []),
      obtenerBoletasApi().catch(() => []),
      obtenerUsuariosApi().catch(() => []),
    ]).then(([juegos, categorias, boletas, usuarios]) => {
      if (!activo) return;
      setResumen({
        totalJuegos: juegos.length,
        criticos: juegos.filter((j) => j.stock <= j.stockCritico).length,
        totalCategorias: categorias.length,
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

  // Anexo 1 (págs. 19 y 32): Vendedor solo visualiza Productos y Órdenes; demás accesos ocultos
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
            Sesión activa: {usuarioActual.nombre} {usuarioActual.apellidos} (
            {etiquetaRol(rolPrincipal)})
          </small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-light btn-sm"
            onClick={() => navigate("/")}
          >
            Ir a la Tienda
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
              Menú de Gestión
            </div>
            <div className="list-group list-group-flush list-group-admin">
              {administrador && (
                <button
                  type="button"
                  className={`list-group-item list-group-item-action ${
                    seccionActiva === "dashboard" ? "active" : ""
                  }`}
                  onClick={() => cambiarSeccion("dashboard")}
                >
                  Dashboard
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
                <>
                  <button
                    type="button"
                    className={`list-group-item list-group-item-action ${
                      seccionActiva === "categorias" ? "active" : ""
                    }`}
                    onClick={() => cambiarSeccion("categorias")}
                  >
                    Categorías
                  </button>

                  <button
                    type="button"
                    className={`list-group-item list-group-item-action ${
                      seccionActiva === "usuarios" ? "active" : ""
                    }`}
                    onClick={() => cambiarSeccion("usuarios")}
                  >
                    Usuarios
                  </button>

                  <button
                    type="button"
                    className={`list-group-item list-group-item-action ${
                      seccionActiva === "perfil" ? "active" : ""
                    }`}
                    onClick={() => cambiarSeccion("perfil")}
                  >
                    Perfil
                  </button>
                </>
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
          {seccionActiva === "dashboard" && administrador && (
            <>
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <div className="card card-admin p-3 h-100 border-primary">
                    <small className="text-white-50 text-uppercase fw-bold">
                      Compras / Órdenes
                    </small>
                    <h3 className="fw-bold text-white my-1">
                      {resumen.totalOrdenes}
                    </h3>
                    <small className="text-warning fw-bold">
                      Recaudación: {formatoPesos(resumen.ventasTotales)}
                    </small>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="card card-admin p-3 h-100">
                    <small className="text-white-50 text-uppercase fw-bold">
                      Productos en Catálogo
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
                      Stock crítico: {resumen.criticos} títulos
                    </small>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="card card-admin p-3 h-100">
                    <small className="text-white-50 text-uppercase fw-bold">
                      Usuarios y Categorías
                    </small>
                    <h3 className="fw-bold text-white my-1">
                      {resumen.totalUsuarios} usuarios
                    </h3>
                    <small className="text-info">
                      {resumen.totalCategorias} categorías activas
                    </small>
                  </div>
                </div>
              </div>

              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h4 className="fw-bold text-white mb-2">Órdenes de Compra</h4>
                    <p className="text-white-50 mb-4">
                      Revisa todas las boletas emitidas, clientes asociados, dirección de despacho y desglose de productos comprados.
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

                <div className="col-12 col-md-6">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h4 className="fw-bold text-white mb-2">
                      Mantenedor de Productos
                    </h4>
                    <p className="text-white-50 mb-4">
                      Administra videojuegos, precios, descuentos de oferta, control de inventario y alertas de stock crítico.
                    </p>
                    <button
                      type="button"
                      className="btn btn-morado w-100 mt-auto py-2"
                      onClick={() => cambiarSeccion("juegos")}
                    >
                      Gestionar Productos
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h4 className="fw-bold text-white mb-2">
                      Mantenedor de Categorías
                    </h4>
                    <p className="text-white-50 mb-4">
                      Organiza los géneros de la tienda sincronizados con el catálogo público.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-light w-100 mt-auto py-2"
                      onClick={() => cambiarSeccion("categorias")}
                    >
                      Gestionar Categorías
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="card h-100 card-admin p-4 rounded-3">
                    <h4 className="fw-bold text-white mb-2">
                      Mantenedor de Usuarios
                    </h4>
                    <p className="text-white-50 mb-4">
                      Administra cuentas con validación de RUN chileno, correos institucionales, comunas y roles JWT.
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

          {seccionActiva === "categorias" && administrador && (
            <MantenedorCategorias alActualizarCatalogo={alActualizarCatalogo} />
          )}

          {seccionActiva === "usuarios" && administrador && (
            <MantenedorUsuarios correoActual={usuarioActual.correo} />
          )}

          {seccionActiva === "perfil" && administrador && (
            <div className="card card-admin p-4 p-md-5 rounded-3">
              <h3 className="fw-bold text-white mb-4 border-bottom border-secondary pb-2">
                Perfil del Administrador
              </h3>
              <div className="row g-3">
                <div className="col-md-6">
                  <small className="text-white-50 d-block">Nombre Completo</small>
                  <strong className="text-white">
                    {usuarioActual.nombre} {usuarioActual.apellidos}
                  </strong>
                </div>
                <div className="col-md-6">
                  <small className="text-white-50 d-block">RUN</small>
                  <code className="text-warning">{usuarioActual.run}</code>
                </div>
                <div className="col-md-6">
                  <small className="text-white-50 d-block">Correo</small>
                  <span className="text-light">{usuarioActual.correo}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-white-50 d-block">Rol Asignado</small>
                  <span className="badge bg-danger">
                    {etiquetaRol(rolPrincipal)}
                  </span>
                </div>
                {usuarioActual.direccion && (
                  <div className="col-12">
                    <small className="text-white-50 d-block">Dirección</small>
                    <span className="text-light">
                      {usuarioActual.direccion} ({usuarioActual.comuna},{" "}
                      {usuarioActual.region})
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AdminPanel;
