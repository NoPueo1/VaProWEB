import type { Juego } from "../services/api";
import TarjetaJuego from "./TarjetaJuego";

interface Props {
  juegos: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Ofertas({ juegos, cargando = false, alComprar, alSeleccionar }: Props) {
  const juegosEnOferta = juegos.filter(
    (j) => j.descuento > 0 || j.precio === 0
  );

  return (
    <section className="my-5">
      <div className="mb-4 border-bottom pb-3">
        <h1 className="display-5 fw-bold text-white mb-2">
          Ofertas Especiales y Free to Play
        </h1>
        <p className="text-white-50 mb-0">
          Aprovecha descuentos exclusivos y títulos gratuitos disponibles por tiempo limitado en VaPro.
        </p>
      </div>

      {cargando ? (
        <div className="text-center py-5 text-white-50">
          Cargando ofertas desde PostgreSQL...
        </div>
      ) : juegosEnOferta.length === 0 ? (
        <div className="card card-admin p-5 text-center text-white-50">
          No hay juegos en oferta en este momento.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          {juegosEnOferta.map((juego) => (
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

export default Ofertas;
