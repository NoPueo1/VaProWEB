import Carrusel from "./Carrusel";
import Catalogo from "./Catalogo";
import type { Juego } from "../services/api";

interface Props {
  juegos: Juego[];
  juegosDestacados: Juego[];
  cargando?: boolean;
  alComprar: (juego: Juego) => void;
  alSeleccionar: (juego: Juego) => void;
}

function Inicio({
  juegos,
  juegosDestacados,
  cargando,
  alComprar,
  alSeleccionar,
}: Props) {
  return (
    <>
      <Carrusel
        juegosDestacados={juegosDestacados}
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
