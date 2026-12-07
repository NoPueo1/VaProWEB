import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import {
  obtenerUsuariosApi,
  guardarUsuarioApi,
  eliminarUsuarioApi,
  etiquetaRol,
  type Usuario,
} from "../../services/api";
import {
  validarRut,
  validarCorreo,
  validarPassword,
} from "../../services/validations";
import { REGIONES_CHILE } from "../../data/chile-data";
import Insignia from "../Insignia";

interface Props {
  correoActual?: string;
}

function MantenedorUsuarios({ correoActual }: Props) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [esEdicion, setEsEdicion] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [idUsuario, setIdUsuario] = useState<number | undefined>(undefined);
  const [run, setRun] = useState("");
  const [rol, setRol] = useState("ROLE_CLIENTE");
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [fecha, setFecha] = useState("");
  const [region, setRegion] = useState("");
  const [comuna, setComuna] = useState("");
  const [direccion, setDireccion] = useState("");

  useEffect(() => {
    let activo = true;
    obtenerUsuariosApi()
      .then((lista) => {
        if (activo) {
          setUsuarios(lista);
          setErrorLista(null);
        }
      })
      .catch((err) => {
        if (activo) {
          setErrorLista(
            err instanceof Error ? err.message : "Error al cargar los usuarios."
          );
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [recarga]);

  const comunasDisponibles =
    REGIONES_CHILE.find((r) => r.id === region)?.comunas || [];

  const abrirModalNuevo = () => {
    setEsEdicion(false);
    setErrorModal(null);
    setIdUsuario(undefined);
    setRun("");
    setRol("ROLE_CLIENTE");
    setNombre("");
    setApellidos("");
    setCorreo("");
    setPassword("");
    setFecha("");
    setRegion("");
    setComuna("");
    setDireccion("");
    setModalAbierto(true);
  };

  const abrirModalEditar = (u: Usuario) => {
    setEsEdicion(true);
    setErrorModal(null);
    setIdUsuario(u.id);
    setRun(u.run);
    setRol(u.roles[0] || "ROLE_CLIENTE");
    setNombre(u.nombre);
    setApellidos(u.apellidos);
    setCorreo(u.correo);
    setPassword("");
    setFecha(u.fechaNacimiento || "");
    setRegion(u.region || "");
    setComuna(u.comuna || "");
    setDireccion(u.direccion || "");
    setModalAbierto(true);
  };

  const manejarGuardar = async (e: FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    const runLimpio = run.trim().toUpperCase();
    const nombreTrim = nombre.trim();
    const apellidosTrim = apellidos.trim();
    const correoTrim = correo.trim();
    const direccionTrim = direccion.trim();
    const passwordTrim = password.trim();

    if (!validarRut(runLimpio)) {
      setErrorModal(
        "El RUN no es válido. Ingresa de 7 a 9 caracteres sin puntos ni guion (ej: 19011022K)."
      );
      return;
    }

    if (!esEdicion) {
      if (!validarPassword(passwordTrim)) {
        setErrorModal("La contraseña debe tener entre 4 y 10 caracteres.");
        return;
      }
    } else if (passwordTrim && !validarPassword(passwordTrim)) {
      setErrorModal("La contraseña debe tener entre 4 y 10 caracteres.");
      return;
    }

    if (!rol) {
      setErrorModal("Debes seleccionar un tipo de usuario.");
      return;
    }
    if (!nombreTrim || nombreTrim.length > 50) {
      setErrorModal(
        "El nombre es obligatorio y no puede superar los 50 caracteres."
      );
      return;
    }
    if (!apellidosTrim || apellidosTrim.length > 100) {
      setErrorModal(
        "Los apellidos son obligatorios y no pueden superar los 100 caracteres."
      );
      return;
    }
    if (!validarCorreo(correoTrim)) {
      setErrorModal(
        "El correo debe ser institucional (@duoc.cl, @profesor.duoc.cl o @gmail.com)."
      );
      return;
    }
    if (!region) {
      setErrorModal("Debes seleccionar una región.");
      return;
    }
    if (!comuna) {
      setErrorModal("Debes seleccionar una comuna.");
      return;
    }
    if (!direccionTrim || direccionTrim.length > 300) {
      setErrorModal(
        "La dirección es obligatoria y no puede superar los 300 caracteres."
      );
      return;
    }

    try {
      await guardarUsuarioApi(
        {
          id: idUsuario,
          run: runLimpio,
          nombre: nombreTrim,
          apellidos: apellidosTrim,
          correo: correoTrim,
          password: passwordTrim,
          fechaNacimiento: fecha,
          region,
          comuna,
          direccion: direccionTrim,
          rol,
        },
        esEdicion
      );
      setModalAbierto(false);
      setRecarga((v) => v + 1);
    } catch (err) {
      setErrorModal(
        err instanceof Error ? err.message : "No se pudo guardar el usuario."
      );
    }
  };

  const manejarEliminar = async (u: Usuario) => {
    if (
      u.id &&
      confirm(
        `¿Seguro que deseas eliminar al usuario ${u.nombre} ${u.apellidos}?`
      )
    ) {
      try {
        await eliminarUsuarioApi(u.id);
        setRecarga((v) => v + 1);
      } catch (err) {
        setErrorLista(
          err instanceof Error ? err.message : "No se pudo eliminar el usuario."
        );
      }
    }
  };

  const textoBusqueda = busqueda.toLowerCase().trim();
  const usuariosFiltrados = usuarios.filter((u) => {
    const runMatch = u.run.toLowerCase().includes(textoBusqueda);
    const nombreMatch = u.nombre.toLowerCase().includes(textoBusqueda);
    const apellidoMatch = u.apellidos.toLowerCase().includes(textoBusqueda);
    const correoMatch = u.correo.toLowerCase().includes(textoBusqueda);
    return runMatch || nombreMatch || apellidoMatch || correoMatch;
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold mb-0 text-white">Gestión de Usuarios</h3>
          <small className="text-white-50">
            {usuarios.length} registrados en PostgreSQL
          </small>
        </div>
        <div>
          <button
            type="button"
            className="btn btn-morado"
            onClick={abrirModalNuevo}
          >
            + Nuevo Usuario
          </button>
        </div>
      </div>

      {errorLista && (
        <div className="alert alert-danger py-2 small" role="alert">
          {errorLista}
        </div>
      )}

      <div className="card card-admin mb-3 shadow-sm">
        <div className="card-body py-2 px-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-6">
              <label htmlFor="buscar-usuario-admin" className="visually-hidden">
                Buscar usuario
              </label>
              <input
                id="buscar-usuario-admin"
                type="search"
                className="form-control form-control-sm"
                placeholder="Buscar por RUN, nombre, apellido o correo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card card-admin shadow-sm mb-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-admin table-hover mb-0">
              <thead>
                <tr>
                  <th>RUN</th>
                  <th>Nombre y Apellidos</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Comuna</th>
                  <th className="text-end" style={{ width: "170px" }}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center text-white-50 py-4"
                    >
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : usuariosFiltrados.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center text-white-50 py-4"
                    >
                      No se encontraron usuarios.
                    </td>
                  </tr>
                ) : (
                  usuariosFiltrados.map((u) => {
                    const rolPrincipal = u.roles[0] || "ROLE_CLIENTE";
                    const esCuentaPropia =
                      Boolean(correoActual) &&
                      u.correo.toLowerCase() === correoActual?.toLowerCase();

                    let rolBadge = "badge bg-secondary";
                    if (rolPrincipal === "ROLE_ADMIN") {
                      rolBadge = "badge bg-danger";
                    } else if (rolPrincipal === "ROLE_VENDEDOR") {
                      rolBadge = "badge bg-info text-dark";
                    }

                    return (
                      <tr key={u.id ?? u.run}>
                        <td>
                          <code className="text-warning bg-black bg-opacity-50 px-2 py-1 rounded">
                            {u.run}
                          </code>
                        </td>
                        <td>
                          <strong className="text-white">
                            {u.nombre} {u.apellidos}
                          </strong>
                          <br />
                          <small className="text-white-50">
                            {u.direccion || ""}
                          </small>
                        </td>
                        <td className="text-light">{u.correo}</td>
                        <td>
                          <Insignia clase={rolBadge}>
                            {etiquetaRol(rolPrincipal)}
                          </Insignia>
                        </td>
                        <td>{u.comuna || "N/A"}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info me-1"
                            onClick={() => abrirModalEditar(u)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={esCuentaPropia}
                            title={
                              esCuentaPropia
                                ? "No puedes eliminar tu propia sesión activa"
                                : "Eliminar usuario"
                            }
                            onClick={() => void manejarEliminar(u)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalAbierto && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-admin text-white">
              <div className="modal-header card-header-morado d-flex justify-content-between align-items-center">
                <h5 className="modal-title mb-0">
                  {esEdicion ? "Editar Usuario" : "Nuevo Usuario"}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setModalAbierto(false)}
                />
              </div>

              <form onSubmit={(e) => void manejarGuardar(e)} noValidate>
                <div className="modal-body p-4">
                  {errorModal && (
                    <div className="alert alert-danger py-2 small" role="alert">
                      {errorModal}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-run"
                        className="form-label text-light fw-bold"
                      >
                        RUN
                      </label>
                      <input
                        id="usr-run"
                        type="text"
                        className="form-control"
                        placeholder="Ej: 19011022K"
                        minLength={7}
                        maxLength={9}
                        value={run}
                        onChange={(e) => setRun(e.target.value)}
                        disabled={esEdicion}
                        required
                      />
                      <small className="form-text text-light opacity-75">
                        Sin puntos ni guion (7 a 9 caracteres).
                      </small>
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-rol"
                        className="form-label text-light fw-bold"
                      >
                        Tipo de Usuario (Rol)
                      </label>
                      <select
                        id="usr-rol"
                        className="form-select"
                        value={rol}
                        onChange={(e) => setRol(e.target.value)}
                        required
                      >
                        <option value="ROLE_ADMIN">Administrador</option>
                        <option value="ROLE_VENDEDOR">Vendedor</option>
                        <option value="ROLE_CLIENTE">Cliente</option>
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-nombre"
                        className="form-label text-light fw-bold"
                      >
                        Nombre (máx. 50)
                      </label>
                      <input
                        id="usr-nombre"
                        type="text"
                        className="form-control"
                        placeholder="Ej: Carlos"
                        maxLength={50}
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-apellidos"
                        className="form-label text-light fw-bold"
                      >
                        Apellidos (máx. 100)
                      </label>
                      <input
                        id="usr-apellidos"
                        type="text"
                        className="form-control"
                        placeholder="Ej: Pérez González"
                        maxLength={100}
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-correo"
                        className="form-label text-light fw-bold"
                      >
                        Correo Institucional
                      </label>
                      <input
                        id="usr-correo"
                        type="email"
                        className="form-control"
                        placeholder="usuario@duoc.cl"
                        maxLength={100}
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                      />
                      <small className="form-text text-light opacity-75">
                        Permitidos: @duoc.cl, @profesor.duoc.cl o @gmail.com
                      </small>
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-password"
                        className="form-label text-light fw-bold"
                      >
                        Contraseña{" "}
                        {esEdicion && (
                          <small className="text-white-50 fw-normal">
                            (Opcional al editar)
                          </small>
                        )}
                      </label>
                      <input
                        id="usr-password"
                        type="password"
                        className="form-control"
                        placeholder="4 a 10 caracteres"
                        minLength={4}
                        maxLength={10}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required={!esEdicion}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-fecha"
                        className="form-label text-light fw-bold"
                      >
                        Fecha de Nacimiento (opcional)
                      </label>
                      <input
                        id="usr-fecha"
                        type="date"
                        className="form-control"
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-region"
                        className="form-label text-light fw-bold"
                      >
                        Región
                      </label>
                      <select
                        id="usr-region"
                        className="form-select"
                        value={region}
                        onChange={(e) => {
                          setRegion(e.target.value);
                          setComuna("");
                        }}
                        required
                      >
                        <option value="">Selecciona una región...</option>
                        {REGIONES_CHILE.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-comuna"
                        className="form-label text-light fw-bold"
                      >
                        Comuna
                      </label>
                      <select
                        id="usr-comuna"
                        className="form-select"
                        value={comuna}
                        onChange={(e) => setComuna(e.target.value)}
                        disabled={!region}
                        required
                      >
                        <option value="">
                          {region
                            ? "Selecciona una comuna..."
                            : "Primero selecciona una región"}
                        </option>
                        {comunasDisponibles.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="usr-direccion"
                        className="form-label text-light fw-bold"
                      >
                        Dirección (máx. 300)
                      </label>
                      <input
                        id="usr-direccion"
                        type="text"
                        className="form-control"
                        placeholder="Av. Providencia 1200"
                        maxLength={300}
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-secondary">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setModalAbierto(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-morado">
                    Guardar Usuario
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MantenedorUsuarios;
