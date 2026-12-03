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

  const categorias = [
    "Todas",
    ...Array.from(new Set(juegos.map((j) => j.categoria).filter(Boolean))),
  ];

  const juegosFiltrados =
    categoriaActiva === "Todas"
      ? juegos
      : juegos.filter((j) => j.categoria === categoriaActiva);

  return (
    <section id="productos" className="my-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 border-bottom pb-2">
        <h3 className="text-white mb-0">
          Catálogo de Juegos ({juegosFiltrados.length})
        </h3>
        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm bg-dark text-white border-secondary"
            aria-label="Filtrar por categoría"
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

      {cargando ? (
        <div className="text-center py-5 text-white-50">
          Cargando catálogo desde PostgreSQL...
        </div>
      ) : juegosFiltrados.length === 0 ? (
        <div className="text-center py-5 text-white-50">
          No hay juegos disponibles en la base de datos.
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
