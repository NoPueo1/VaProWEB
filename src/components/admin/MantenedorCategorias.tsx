import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import {
  obtenerCategoriasApi,
  guardarCategoriaApi,
  eliminarCategoriaApi,
  type Categoria,
} from "../../services/api";

interface Props {
  alActualizarCatalogo: () => void;
}

function MantenedorCategorias({ alActualizarCatalogo }: Props) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [esEdicion, setEsEdicion] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [idCategoria, setIdCategoria] = useState<number | undefined>(undefined);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");

  useEffect(() => {
    let activo = true;
    obtenerCategoriasApi()
      .then((lista) => {
        if (activo) {
          setCategorias(lista);
          setErrorLista(null);
        }
      })
      .catch((err) => {
        if (activo) {
          setErrorLista(
            err instanceof Error
              ? err.message
              : "Error al cargar las categorías."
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

  const abrirNueva = () => {
    setEsEdicion(false);
    setErrorModal(null);
    setIdCategoria(undefined);
    setNombre("");
    setDescripcion("");
    setModalAbierto(true);
  };

  const abrirEditar = (c: Categoria) => {
    setEsEdicion(true);
    setErrorModal(null);
    setIdCategoria(c.id);
    setNombre(c.nombre);
    setDescripcion(c.descripcion || "");
    setModalAbierto(true);
  };

  const manejarGuardar = async (e: FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    const nombreTrim = nombre.trim();
    const descTrim = descripcion.trim();

    if (!nombreTrim || nombreTrim.length > 100) {
      setErrorModal(
        "El nombre de la categoría es obligatorio y no puede superar los 100 caracteres."
      );
      return;
    }
    if (descTrim.length > 300) {
      setErrorModal("La descripción no puede superar los 300 caracteres.");
      return;
    }

    try {
      await guardarCategoriaApi(
        { id: idCategoria, nombre: nombreTrim, descripcion: descTrim },
        esEdicion
      );
      setModalAbierto(false);
      setRecarga((v) => v + 1);
      alActualizarCatalogo();
    } catch (err) {
      setErrorModal(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la categoría."
      );
    }
  };

  const manejarEliminar = async (c: Categoria) => {
    if (confirm(`¿Seguro que deseas eliminar la categoría "${c.nombre}"?`)) {
      try {
        await eliminarCategoriaApi(c.id);
        setRecarga((v) => v + 1);
      } catch (err) {
        setErrorLista(
          err instanceof Error
            ? err.message
            : "No se pudo eliminar la categoría."
        );
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold mb-0 text-white">Gestión de Categorías</h3>
          <small className="text-white-50">
            {categorias.length} categorías en PostgreSQL
          </small>
        </div>
        <button type="button" className="btn btn-morado" onClick={abrirNueva}>
          + Nueva Categoría
        </button>
      </div>

      {errorLista && (
        <div className="alert alert-danger py-2 small" role="alert">
          {errorLista}
        </div>
      )}

      <div className="card card-admin shadow-sm mb-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-admin table-hover mb-0">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th className="text-end" style={{ width: "170px" }}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={4} className="text-center text-white-50 py-4">
                      Cargando categorías...
                    </td>
                  </tr>
                ) : categorias.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center text-white-50 py-4">
                      No hay categorías registradas.
                    </td>
                  </tr>
                ) : (
                  categorias.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <code className="text-warning">#{c.id}</code>
                      </td>
                      <td>
                        <strong className="text-white">{c.nombre}</strong>
                      </td>
                      <td className="text-light small">
                        {c.descripcion || "Sin descripción"}
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-info me-1"
                          onClick={() => abrirEditar(c)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => void manejarEliminar(c)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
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
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-admin text-white">
              <div className="modal-header card-header-morado d-flex justify-content-between align-items-center">
                <h5 className="modal-title mb-0">
                  {esEdicion ? "Editar Categoría" : "Nueva Categoría"}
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

                  <div className="mb-3">
                    <label
                      htmlFor="cat-nombre"
                      className="form-label text-light fw-bold"
                    >
                      Nombre de la Categoría
                    </label>
                    <input
                      id="cat-nombre"
                      type="text"
                      className="form-control"
                      placeholder="Ej: Simulación"
                      maxLength={100}
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-2">
                    <label
                      htmlFor="cat-descripcion"
                      className="form-label text-light fw-bold"
                    >
                      Descripción (opcional)
                    </label>
                    <textarea
                      id="cat-descripcion"
                      className="form-control"
                      rows={3}
                      maxLength={300}
                      placeholder="Breve descripción del género..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                    />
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
                    Guardar Categoría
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

export default MantenedorCategorias;
