import Carrusel from "./Carrusel";
import Catalogo from "./Catalogo";
import TarjetaJuego from "./TarjetaJuego";
import type { Juego } from "../services/api";

interface Props {
  juegos: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Inicio({ juegos, cargando, alComprar, alSeleccionar }: Props) {
  const ofertasActivas = juegos.filter(
    (j) => j.precio > 0 && j.precio < j.precioNormal
  );

  return (
    <>
      <Carrusel
        juegosDestacados={juegos.slice(0, 4)}
        alSeleccionar={alSeleccionar}
        alComprar={alComprar}
      />

      {ofertasActivas.length > 0 && (
        <section className="mb-5" aria-label="Descuentos y ofertas especiales">
          <h2 className="h5 text-uppercase fw-bold text-white mb-3">
            Ofertas Especiales
          </h2>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
            {ofertasActivas.slice(0, 4).map((juego) => (
              <TarjetaJuego
                key={juego.id}
                juego={juego}
                alComprar={alComprar}
                alSeleccionar={alSeleccionar}
              />
            ))}
          </div>
        </section>
      )}

      <Catalogo
        juegos={juegos}
        cargando={cargando}
        alComprar={alComprar}
        alSeleccionar={alSeleccionar}
      />
    </>
  );
}

export default Inicio;
