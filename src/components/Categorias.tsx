import { useState, useEffect } from "react";
import { obtenerCategoriasApi, type Categoria, type Juego } from "../services/api";
import TarjetaJuego from "./TarjetaJuego";
import Insignia from "./Insignia";

interface Props {
  juegos: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Categorias({ juegos, cargando = false, alComprar, alSeleccionar }: Props) {
  const [categoriasBd, setCategoriasBd] = useState<Categoria[]>([]);
  const [seleccionada, setSeleccionada] = useState<string>("Todas");

  useEffect(() => {
    let activo = true;
    obtenerCategoriasApi()
      .then((lista) => {
        if (activo) setCategoriasBd(lista);
      })
      .catch(() => {
        if (activo) setCategoriasBd([]);
      });
    return () => {
      activo = false;
    };
  }, []);

  const nombresCategorias =
    categoriasBd.length > 0
      ? categoriasBd
      : Array.from(new Set(juegos.map((j) => j.categoria).filter(Boolean))).map(
          (nombre, idx) => ({
            id: idx + 1,
            nombre,
            descripcion: `Títulos del género ${nombre}.`,
          })
        );

  const juegosMostrados =
    seleccionada === "Todas"
      ? juegos
      : juegos.filter((j) => j.categoria === seleccionada);

  return (
    <section className="my-5">
      <div className="mb-4 border-bottom pb-3">
        <h1 className="display-5 fw-bold text-white mb-2">
          Explorar por Categorías
        </h1>
        <p className="text-white-50 mb-0">
          Selecciona un género almacenado en PostgreSQL para filtrar los títulos disponibles.
        </p>
      </div>

      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-3 mb-5">
        <div className="col">
          <button
            type="button"
            onClick={() => setSeleccionada("Todas")}
            className={`card h-100 w-100 text-start p-3 game-card ${
              seleccionada === "Todas" ? "border-primary" : ""
            }`}
          >
            <div className="d-flex justify-content-between align-items-center mb-1">
              <strong className="text-white">Todas las Categorías</strong>
              <Insignia clase="badge bg-primary">{juegos.length}</Insignia>
            </div>
            <small className="text-white-50">
              Ver el catálogo completo de la tienda VaPro.
            </small>
          </button>
        </div>

        {nombresCategorias.map((cat) => {
          const totalCat = juegos.filter((j) => j.categoria === cat.nombre).length;
          const activa = seleccionada === cat.nombre;
          return (
            <div key={cat.id} className="col">
              <button
                type="button"
                onClick={() => setSeleccionada(cat.nombre)}
                className={`card h-100 w-100 text-start p-3 game-card ${
                  activa ? "border-primary" : ""
                }`}
              >
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <strong className="text-white">{cat.nombre}</strong>
                  <Insignia
                    clase={activa ? "badge bg-primary" : "badge bg-secondary"}
                  >
                    {totalCat}
                  </Insignia>
                </div>
                <small className="text-white-50">
                  {cat.descripcion || `Videojuegos de ${cat.nombre}`}
                </small>
              </button>
            </div>
          );
        })}
      </div>

      <h3 className="text-white fw-bold mb-4">
        {seleccionada === "Todas"
          ? `Todos los Juegos (${juegosMostrados.length})`
          : `Categoría: ${seleccionada} (${juegosMostrados.length})`}
      </h3>

      {cargando ? (
        <div className="text-center py-5 text-white-50">
          Cargando videojuegos...
        </div>
      ) : juegosMostrados.length === 0 ? (
        <div className="card card-admin p-5 text-center text-white-50">
          No hay juegos registrados en esta categoría actualmente.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          {juegosMostrados.map((juego) => (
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

export default Categorias;
