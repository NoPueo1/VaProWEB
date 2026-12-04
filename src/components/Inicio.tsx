import Carrusel from "./Carrusel";
import Catalogo from "./Catalogo";
import type { Juego } from "../services/api";

interface Props {
  juegos: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Inicio({ juegos, cargando, alComprar, alSeleccionar }: Props) {
  return (
    <>
      <Carrusel
        juegosDestacados={juegos.slice(0, 3)}
        alSeleccionar={alSeleccionar}
      />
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
