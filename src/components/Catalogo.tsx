import { useState } from "react";
import type { Juego } from "../services/api";
import TarjetaJuego from "./TarjetaJuego";

interface Props {
  juegos: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Catalogo({ juegos, cargando = false, alComprar, alSeleccionar }: Props) {
  const [categoriaActiva, setCategoriaActiva] = useState<string>("Todas");
  const [busqueda, setBusqueda] = useState<string>("");

  const categorias = [
    "Todas",
    ...Array.from(new Set(juegos.map((j) => j.categoria).filter(Boolean))),
  ];

  const termino = busqueda.trim().toLowerCase();
  const juegosFiltrados = juegos.filter((j) => {
    const coincideCategoria =
      categoriaActiva === "Todas" || j.categoria === categoriaActiva;
    const coincideBusqueda =
      !termino ||
      j.nombre.toLowerCase().includes(termino) ||
      j.codigo.toLowerCase().includes(termino);
    return coincideCategoria && coincideBusqueda;
  });

  return (
    <section id="productos" className="my-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 border-bottom pb-3">
        <h2 className="h3 text-white mb-0">
          Catálogo de Juegos ({juegosFiltrados.length})
        </h2>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div>
            <label htmlFor="catalogo-busqueda" className="visually-hidden">
              Buscar videojuego
            </label>
            <input
              id="catalogo-busqueda"
              type="search"
              className="form-control form-control-sm"
              placeholder="Buscar juego..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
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
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5 text-white-50">
          Cargando catálogo desde PostgreSQL...
        </div>
      ) : juegosFiltrados.length === 0 ? (
        <div className="text-center py-5 text-white-50">
          No se encontraron juegos con los filtros seleccionados.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          {juegosFiltrados.map((juego) => (
            <TarjetaJuego
              key={juego.id}
              juego={juego}
              alComprar={alComprar}
              alSeleccionar={alSeleccionar}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default Catalogo;
