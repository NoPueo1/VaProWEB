import { useState } from "react";
import type { Juego } from "../services/api";
import { formatoPesos, porcentajeDescuento } from "../services/validations";
import Boton from "./Boton";
import Insignia from "./Insignia";

type PestanaCatalogo = "todos" | "ofertas" | "gratuitos";

interface Props {
  juegos: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Catalogo({
  juegos,
  cargando = false,
  alComprar,
  alSeleccionar,
}: Props) {
  const [pestana, setPestana] = useState<PestanaCatalogo>("todos");
  const [categoriaActiva, setCategoriaActiva] = useState<string>("Todas");
  const [busqueda, setBusqueda] = useState<string>("");
  const [idPreview, setIdPreview] = useState<number | null>(null);

  const categorias = [
    "Todas",
    ...Array.from(new Set(juegos.map((j) => j.categoria).filter(Boolean))),
  ];

  const termino = busqueda.trim().toLowerCase();
  const juegosFiltrados = juegos.filter((j) => {
    const coincidePestana =
      pestana === "todos" ||
      (pestana === "ofertas" && j.precio > 0 && j.precio < j.precioNormal) ||
      (pestana === "gratuitos" && j.precio === 0);

    const coincideCategoria =
      categoriaActiva === "Todas" || j.categoria === categoriaActiva;

    const coincideBusqueda =
      !termino ||
      j.nombre.toLowerCase().includes(termino) ||
      j.codigo.toLowerCase().includes(termino);

    return coincidePestana && coincideCategoria && coincideBusqueda;
  });

  const juegoPreview =
    juegosFiltrados.find((j) => j.id === idPreview) ??
    juegosFiltrados[0] ??
    null;

  return (
    <section id="explorar-tienda" className="my-5">
      <div className="barra-tienda rounded d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex flex-wrap gap-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={pestana === "todos"}
            className={`tab-tienda rounded ${
              pestana === "todos" ? "activa" : ""
            }`}
            onClick={() => setPestana("todos")}
          >
            Todos ({juegos.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === "ofertas"}
            className={`tab-tienda rounded ${
              pestana === "ofertas" ? "activa" : ""
            }`}
            onClick={() => setPestana("ofertas")}
          >
            Ofertas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestana === "gratuitos"}
            className={`tab-tienda rounded ${
              pestana === "gratuitos" ? "activa" : ""
            }`}
            onClick={() => setPestana("gratuitos")}
          >
            Gratuitos
          </button>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div>
            <label htmlFor="catalogo-categoria" className="visually-hidden">
              Filtrar por categoría
            </label>
            <select
              id="catalogo-categoria"
              className="form-select form-select-sm"
              value={categoriaActiva}
              onChange={(e) => setCategoriaActiva(e.target.value)}
            >
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "Todas" ? "Categorías: Todas" : cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="catalogo-busqueda" className="visually-hidden">
              Buscar en la tienda
            </label>
            <input
              id="catalogo-busqueda"
              type="search"
              className="form-control form-control-sm"
              placeholder="Buscar en la tienda..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5 text-white-50">
          Cargando catálogo desde PostgreSQL...
        </div>
      ) : juegosFiltrados.length === 0 ? (
        <div className="card card-admin p-5 text-center text-white-50">
          No se encontraron juegos con los filtros seleccionados.
        </div>
      ) : (
        <div className="row g-3 align-items-start">
          <div className="col-lg-8 d-flex flex-column gap-2">
            {juegosFiltrados.map((juego) => {
              const pct = porcentajeDescuento(juego.precio, juego.precioNormal);
              const activo = juegoPreview?.id === juego.id;
              return (
                <article
                  key={juego.id}
                  className={`fila-catalogo rounded d-flex align-items-center justify-content-between gap-3 ${
                    activo ? "activa" : ""
                  }`}
                  onMouseEnter={() => setIdPreview(juego.id)}
                  onClick={() => alSeleccionar(juego)}
                >
                  <div className="d-flex align-items-center gap-3 overflow-hidden">
                    <img
                      src={juego.imagen}
                      alt={juego.nombre}
                      className="fila-catalogo-img rounded"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/Assets/logo.png";
                      }}
                    />
                    <div className="overflow-hidden">
                      <h6 className="fw-bold text-white text-truncate mb-1">
                        {juego.nombre}
                      </h6>
                      <div className="d-flex flex-wrap gap-1">
                        {juego.etiquetas.map((tag) => (
                          <Insignia key={tag} clase="badge bg-secondary">
                            {tag}
                          </Insignia>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-2 flex-shrink-0">
                    {pct > 0 && <span className="descuento-box">-{pct}%</span>}
                    <div className="text-end" style={{ minWidth: "78px" }}>
                      {pct > 0 && (
                        <small className="text-white-50 text-decoration-line-through d-block">
                          {formatoPesos(juego.precioNormal)}
                        </small>
                      )}
                      <span
                        className={`fw-bold ${
                          juego.precio === 0 ? "text-info" : "text-light"
                        }`}
                      >
                        {formatoPesos(juego.precio)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="col-lg-4 d-none d-lg-block">
            {juegoPreview && (
              <aside className="panel-preview rounded p-3">
                <h5 className="fw-bold text-white mb-2">
                  {juegoPreview.nombre}
                </h5>
                <div className="mb-2">
                  {juegoPreview.etiquetas.map((tag) => (
                    <Insignia key={tag} clase="badge bg-secondary me-1">
                      {tag}
                    </Insignia>
                  ))}
                </div>
                <p className="text-white-50 small mb-3">
                  {juegoPreview.descripcion}
                </p>

                <div className="d-flex flex-column gap-2 mb-3">
                  <img
                    src={juegoPreview.imagen}
                    alt={juegoPreview.nombre}
                    className="panel-preview-img rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/Assets/logo.png";
                    }}
                  />
                  {juegoPreview.gameplay &&
                    juegoPreview.gameplay !== juegoPreview.imagen && (
                      <img
                        src={juegoPreview.gameplay}
                        alt={`Gameplay de ${juegoPreview.nombre}`}
                        className="panel-preview-img rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/Assets/logo.png";
                        }}
                      />
                    )}
                </div>

                <div className="d-flex justify-content-between align-items-center small text-white-50 mb-3">
                  <span>Categoría: {juegoPreview.categoria}</span>
                  <span>Stock: {juegoPreview.stock}</span>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-light w-50"
                    onClick={() => alSeleccionar(juegoPreview)}
                  >
                    Ver Ficha
                  </button>
                  <Boton
                    clase={`btn btn-sm w-50 ${
                      juegoPreview.stock <= 0 ? "btn-secondary" : "btn-morado"
                    }`}
                    deshabilitado={juegoPreview.stock <= 0}
                    alHacerClick={() => alComprar(juegoPreview)}
                  >
                    {juegoPreview.stock <= 0 ? "Agotado" : "Comprar"}
                  </Boton>
                </div>
              </aside>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Catalogo;
