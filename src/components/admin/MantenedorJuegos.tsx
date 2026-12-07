import { useState, useEffect } from "react";
import type { FormEvent, ChangeEvent } from "react";
import {
  obtenerJuegosApi,
  obtenerCategoriasApi,
  guardarJuegoApi,
  eliminarJuegoApi,
  type Categoria,
  type Juego,
} from "../../services/api";
import { formatoPesos } from "../../services/validations";
import Insignia from "../Insignia";

interface Props {
  alActualizarCatalogo: () => void;
  soloLectura?: boolean;
}

const CATEGORIAS_RESPALDO = [
  "Acción",
  "Aventura",
  "Horror",
  "Deportes",
  "Lucha",
  "Casual",
  "Carreras",
  "Estrategia",
  "Plataformas",
];

function MantenedorJuegos({ alActualizarCatalogo, soloLectura = false }: Props) {
  const [juegos, setJuegos] = useState<Juego[]>([]);
  const [categoriasBd, setCategoriasBd] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [soloCriticos, setSoloCriticos] = useState(false);

  const [juegoDetalle, setJuegoDetalle] = useState<Juego | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [esEdicion, setEsEdicion] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [id, setId] = useState<number | undefined>(undefined);
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("Acción");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState<string>("");
  const [descuento, setDescuento] = useState<string>("0");
  const [stock, setStock] = useState<string>("10");
  const [stockCritico, setStockCritico] = useState<string>("3");
  const [imagen, setImagen] = useState("/Assets/logo.png");
  const [imagenUrl, setImagenUrl] = useState("");
  const [gameplayOriginal, setGameplayOriginal] = useState("");
  const [etiquetasOriginales, setEtiquetasOriginales] = useState<string[]>([]);

  useEffect(() => {
    let activo = true;
    Promise.all([obtenerJuegosApi(), obtenerCategoriasApi().catch(() => [])])
      .then(([listaJuegos, listaCats]) => {
        if (activo) {
          setJuegos(listaJuegos);
          setCategoriasBd(listaCats);
          setErrorLista(null);
        }
      })
      .catch((err) => {
        if (activo) {
          setErrorLista(
            err instanceof Error ? err.message : "Error al cargar los juegos."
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

  const opcionesCategorias =
    categoriasBd.length > 0
      ? categoriasBd.map((c) => c.nombre)
      : CATEGORIAS_RESPALDO;

  const refrescar = () => {
    setRecarga((v) => v + 1);
    alActualizarCatalogo();
  };

  const abrirModalNuevo = () => {
    setEsEdicion(false);
    setErrorModal(null);
    setId(undefined);
    setCodigo("");
    setNombre("");
    setCategoria(opcionesCategorias[0] || "Acción");
    setDescripcion("");
    setPrecio("");
    setDescuento("0");
    setStock("10");
    setStockCritico("3");
    setImagen("/Assets/logo.png");
    setImagenUrl("");
    setGameplayOriginal("");
    setEtiquetasOriginales([]);
    setModalAbierto(true);
  };

  const abrirModalEditar = (juego: Juego) => {
    setEsEdicion(true);
    setErrorModal(null);
    setId(juego.id);
    setCodigo(juego.codigo);
    setNombre(juego.nombre);
    setCategoria(juego.categoria || opcionesCategorias[0] || "Acción");
    setDescripcion(juego.descripcion || "");
    setPrecio(String(juego.precio));
    setDescuento(String(juego.descuento ?? 0));
    setStock(String(juego.stock));
    setStockCritico(String(juego.stockCritico ?? 0));
    setImagen(juego.imagen || "/Assets/logo.png");
    setImagenUrl(juego.imagen || "");
    setGameplayOriginal(juego.gameplay || juego.imagen || "/Assets/logo.png");
    setEtiquetasOriginales(juego.etiquetas);
    setModalAbierto(true);
  };

  const manejarArchivo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImagen(event.target.result as string);
          setImagenUrl("");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const manejarGuardar = async (e: FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    const codigoTrim = codigo.trim().toUpperCase();
    const nombreTrim = nombre.trim();
    const descTrim = descripcion.trim();
    const precioStr = String(precio).trim();
    const stockStr = String(stock).trim();
    const stockCriticoStr = String(stockCritico).trim();
    const descuentoStr = String(descuento).trim();

    if (codigoTrim.length < 3) {
      setErrorModal(
        "El código del producto es obligatorio y debe tener mínimo 3 caracteres."
      );
      return;
    }
    if (!nombreTrim || nombreTrim.length > 100) {
      setErrorModal(
        "El nombre es obligatorio y no puede superar los 100 caracteres."
      );
      return;
    }
    if (descTrim.length > 500) {
      setErrorModal("La descripción no puede superar los 500 caracteres.");
      return;
    }
    if (precioStr === "" || Number.isNaN(Number(precioStr)) || Number(precioStr) < 0) {
      setErrorModal(
        "El precio es obligatorio y debe ser mayor o igual a 0 (0 = producto FREE)."
      );
      return;
    }
    const precioNum = Math.round(Number(precioStr));

    const stockNum = Number(stockStr);
    if (
      stockStr === "" ||
      Number.isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      setErrorModal(
        "El stock es obligatorio y debe ser un número entero mayor o igual a 0."
      );
      return;
    }

    const stockCriticoNum =
      stockCriticoStr === "" ? 0 : Number(stockCriticoStr);
    if (
      Number.isNaN(stockCriticoNum) ||
      !Number.isInteger(stockCriticoNum) ||
      stockCriticoNum < 0
    ) {
      setErrorModal(
        "El stock crítico debe ser un número entero mayor o igual a 0."
      );
      return;
    }

    const descuentoNum = descuentoStr === "" ? 0 : Number(descuentoStr);
    if (
      Number.isNaN(descuentoNum) ||
      !Number.isInteger(descuentoNum) ||
      descuentoNum < 0 ||
      descuentoNum > 90
    ) {
      setErrorModal("El descuento debe ser un entero entre 0 y 90.");
      return;
    }

    if (!categoria) {
      setErrorModal("Debes seleccionar una categoría.");
      return;
    }

    const imagenFinal = imagenUrl.trim() || imagen || "/Assets/logo.png";
    const gameplayFinal = esEdicion && gameplayOriginal
      ? gameplayOriginal
      : imagenFinal;
    const etiquetasFinales =
      esEdicion && etiquetasOriginales.length > 0
        ? Array.from(new Set([categoria, ...etiquetasOriginales.slice(1)]))
        : [categoria];

    try {
      await guardarJuegoApi(
        {
          id,
          codigo: codigoTrim,
          nombre: nombreTrim,
          descripcion: descTrim,
          precio: precioNum,
          descuento: descuentoNum,
          stock: stockNum,
          stockCritico: stockCriticoNum,
          categoria,
          imagen: imagenFinal,
          gameplay: gameplayFinal,
          etiquetas: etiquetasFinales,
        },
        esEdicion
      );
      setModalAbierto(false);
      refrescar();
    } catch (err) {
      setErrorModal(
        err instanceof Error ? err.message : "No se pudo guardar el juego."
      );
    }
  };

  const manejarEliminar = async (juego: Juego) => {
    if (confirm(`¿Seguro que deseas eliminar "${juego.nombre}"?`)) {
      try {
        await eliminarJuegoApi(juego.id);
        refrescar();
      } catch (err) {
        setErrorLista(
          err instanceof Error ? err.message : "No se pudo eliminar el juego."
        );
      }
    }
  };

  const totalCriticos = juegos.filter((j) => j.stock <= j.stockCritico).length;
  const textoBusqueda = busqueda.toLowerCase().trim();
  const juegosFiltrados = juegos.filter((j) => {
    const coincideTexto =
      j.nombre.toLowerCase().includes(textoBusqueda) ||
      j.codigo.toLowerCase().includes(textoBusqueda);
    const coincideCritico = !soloCriticos || j.stock <= j.stockCritico;
    return coincideTexto && coincideCritico;
  });

  const alertaStockModal =
    stock.trim() !== "" &&
    stockCritico.trim() !== "" &&
    !Number.isNaN(Number(stock)) &&
    !Number.isNaN(Number(stockCritico)) &&
    Number(stock) <= Number(stockCritico);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-0 text-white">
            {soloLectura ? "Inventario de Productos" : "Catálogo de Juegos"}
          </h3>
          <small className="text-white-50">
            {juegos.length} registrados en PostgreSQL
          </small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className={`btn btn-sm ${
              soloCriticos ? "btn-danger" : "btn-outline-light"
            }`}
            onClick={() => setSoloCriticos((v) => !v)}
          >
            Stock Crítico ({totalCriticos})
          </button>
          {!soloLectura && (
            <button
              type="button"
              className="btn btn-morado"
              onClick={abrirModalNuevo}
            >
              + Agregar Nuevo Juego
            </button>
          )}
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
              <label htmlFor="buscar-juego-admin" className="visually-hidden">
                Buscar juego
              </label>
              <input
                id="buscar-juego-admin"
                type="search"
                className="form-control form-control-sm"
                placeholder="Buscar juego por nombre o código..."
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
                  <th style={{ width: "60px" }}>Foto</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th className="text-end" style={{ width: "210px" }}>
                    {soloLectura ? "Detalle" : "Acciones"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center text-white-50 py-4"
                    >
                      Cargando juegos...
                    </td>
                  </tr>
                ) : juegosFiltrados.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center text-white-50 py-4"
                    >
                      No hay juegos que coincidan con el filtro.
                    </td>
                  </tr>
                ) : (
                  juegosFiltrados.map((j) => {
                    const esCritico = j.stock <= j.stockCritico;
                    return (
                      <tr key={j.id}>
                        <td style={{ width: "60px" }}>
                          <img
                            src={j.imagen}
                            alt={j.nombre}
                            className="foto-juego-thumb"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "/Assets/logo.png";
                            }}
                          />
                        </td>
                        <td>
                          <code className="text-warning bg-black bg-opacity-50 px-2 py-1 rounded">
                            {j.codigo}
                          </code>
                        </td>
                        <td>
                          <strong className="text-white">{j.nombre}</strong>
                          {j.descuento > 0 && (
                            <Insignia clase="badge bg-success ms-2">
                              -{j.descuento}%
                            </Insignia>
                          )}
                        </td>
                        <td>
                          <Insignia clase="badge bg-secondary">
                            {j.categoria}
                          </Insignia>
                        </td>
                        <td>
                          <span className="text-warning fw-bold">
                            {formatoPesos(j.precio)}
                          </span>
                        </td>
                        <td>
                          <span className="text-light">{j.stock}</span>
                          {esCritico && (
                            <Insignia clase="badge bg-danger ms-1">
                              Crítico
                            </Insignia>
                          )}
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-light me-1"
                            onClick={() => setJuegoDetalle(j)}
                          >
                            Ver
                          </button>
                          {!soloLectura && (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-info me-1"
                                onClick={() => abrirModalEditar(j)}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => void manejarEliminar(j)}
                              >
                                Eliminar
                              </button>
                            </>
                          )}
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

      {juegoDetalle && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-admin text-white">
              <div className="modal-header card-header-morado d-flex justify-content-between align-items-center">
                <h5 className="modal-title mb-0">
                  Ficha del Producto — {juegoDetalle.nombre}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setJuegoDetalle(null)}
                />
              </div>
              <div className="modal-body p-4">
                <div className="row g-4 align-items-center">
                  <div className="col-md-5">
                    <img
                      src={juegoDetalle.imagen}
                      alt={juegoDetalle.nombre}
                      className="img-fluid rounded border border-secondary w-100"
                    />
                  </div>
                  <div className="col-md-7">
                    <div className="mb-2">
                      <code className="text-warning me-2">
                        {juegoDetalle.codigo}
                      </code>
                      <Insignia clase="badge bg-secondary">
                        {juegoDetalle.categoria}
                      </Insignia>
                    </div>
                    <h4 className="fw-bold text-white mb-2">
                      {juegoDetalle.nombre}
                    </h4>
                    <p className="text-light small mb-3">
                      {juegoDetalle.descripcion || "Sin descripción registrada."}
                    </p>
                    <ul className="list-unstyled small text-white-50 mb-0">
                      <li className="mb-1">
                        <strong className="text-light">Precio:</strong>{" "}
                        <span className="text-warning fw-bold">
                          {formatoPesos(juegoDetalle.precio)}
                        </span>
                      </li>
                      <li className="mb-1">
                        <strong className="text-light">Descuento activo:</strong>{" "}
                        {juegoDetalle.descuento}%
                      </li>
                      <li className="mb-1">
                        <strong className="text-light">Stock actual:</strong>{" "}
                        {juegoDetalle.stock} unidades
                      </li>
                      <li>
                        <strong className="text-light">Umbral Stock Crítico:</strong>{" "}
                        {juegoDetalle.stockCritico} unidades
                        {juegoDetalle.stock <= juegoDetalle.stockCritico && (
                          <span className="badge bg-danger ms-2">
                            Alerta de reposición
                          </span>
                        )}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => setJuegoDetalle(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalAbierto && !soloLectura && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-admin text-white">
              <div className="modal-header card-header-morado d-flex justify-content-between align-items-center">
                <h5 className="modal-title mb-0">
                  {esEdicion ? "Editar Juego" : "Nuevo Juego"}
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

                  {alertaStockModal && (
                    <div className="alert alert-warning py-2 small" role="alert">
                      Alerta de inventario: el stock ingresado ({stock}) es igual o inferior al stock crítico ({stockCritico}).
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="juego-codigo"
                        className="form-label text-light fw-bold"
                      >
                        Código del Producto (mín. 3 caracteres)
                      </label>
                      <input
                        id="juego-codigo"
                        type="text"
                        className="form-control"
                        placeholder="Ej: CP2099"
                        minLength={3}
                        value={codigo}
                        onChange={(e) => setCodigo(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="juego-nombre"
                        className="form-label text-light fw-bold"
                      >
                        Nombre del Juego (máx. 100)
                      </label>
                      <input
                        id="juego-nombre"
                        type="text"
                        className="form-control"
                        placeholder="Ej: Cyberpunk 2099"
                        maxLength={100}
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label
                        htmlFor="juego-categoria"
                        className="form-label text-light fw-bold"
                      >
                        Categoría
                      </label>
                      <select
                        id="juego-categoria"
                        className="form-select"
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                        required
                      >
                        {opcionesCategorias.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-4">
                      <label
                        htmlFor="juego-precio"
                        className="form-label text-light fw-bold"
                      >
                        Precio ($ CLP, 0 = FREE)
                      </label>
                      <input
                        id="juego-precio"
                        type="number"
                        className="form-control"
                        placeholder="0 o ej. 19990"
                        min="0"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label
                        htmlFor="juego-descuento"
                        className="form-label text-light fw-bold"
                      >
                        % Oferta (opcional)
                      </label>
                      <input
                        id="juego-descuento"
                        type="number"
                        className="form-control"
                        placeholder="0"
                        min="0"
                        max="90"
                        step="1"
                        value={descuento}
                        onChange={(e) => setDescuento(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="juego-stock"
                        className="form-label text-light fw-bold"
                      >
                        Stock (entero &gt;= 0)
                      </label>
                      <input
                        id="juego-stock"
                        type="number"
                        className="form-control"
                        placeholder="10"
                        min="0"
                        step="1"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="juego-stock-critico"
                        className="form-label text-light fw-bold"
                      >
                        Stock Crítico (opcional, entero &gt;= 0)
                      </label>
                      <input
                        id="juego-stock-critico"
                        type="number"
                        className="form-control"
                        placeholder="3"
                        min="0"
                        step="1"
                        value={stockCritico}
                        onChange={(e) => setStockCritico(e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <div className="d-flex justify-content-between align-items-center">
                        <label
                          htmlFor="juego-descripcion"
                          className="form-label text-light fw-bold"
                        >
                          Descripción (opcional)
                        </label>
                        <small className="text-white-50">
                          {descripcion.length}/500
                        </small>
                      </div>
                      <textarea
                        id="juego-descripcion"
                        className="form-control"
                        rows={3}
                        maxLength={500}
                        placeholder="Breve reseña del videojuego (máx. 500 caracteres)..."
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <label
                        htmlFor="juego-archivo"
                        className="form-label text-light fw-bold"
                      >
                        Cargar Imagen (opcional)
                      </label>
                      <input
                        id="juego-archivo"
                        type="file"
                        className="form-control"
                        accept="image/*"
                        onChange={manejarArchivo}
                      />
                      <label htmlFor="juego-imagen-url" className="visually-hidden">
                        URL de imagen
                      </label>
                      <input
                        id="juego-imagen-url"
                        type="text"
                        className="form-control form-control-sm mt-2"
                        placeholder="O pega el enlace / ruta de la imagen"
                        value={imagenUrl}
                        onChange={(e) => {
                          setImagenUrl(e.target.value);
                          setImagen(e.target.value);
                        }}
                      />
                      <div className="form-text text-white-50">
                        Si no cargas imagen, se asignará una por defecto.
                      </div>

                      {imagen && (
                        <div className="text-center mt-2">
                          <img
                            src={imagen}
                            alt="Vista previa"
                            className="foto-preview"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "/Assets/logo.png";
                            }}
                          />
                        </div>
                      )}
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
                    Guardar Juego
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

export default MantenedorJuegos;
