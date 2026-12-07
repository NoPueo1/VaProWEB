import type { Juego } from "../services/api";
import { calcularPrecioOriginal, formatoPesos } from "../services/validations";
import Boton from "./Boton";
import Insignia from "./Insignia";

interface Props {
  juego: Juego;
  alComprar?: (juego: Juego) => void;
  alSeleccionar?: (juego: Juego) => void;
}

function TarjetaJuego({ juego, alComprar, alSeleccionar }: Props) {
  const agotado = juego.stock <= 0;
  const tieneDescuento = juego.descuento > 0 && juego.precio > 0;
  const precioAntes = calcularPrecioOriginal(juego.precio, juego.descuento);

  return (
    <div className="col">
      <article className="card h-100 game-card">
        <div
          role="button"
          tabIndex={0}
          onClick={() => alSeleccionar?.(juego)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              alSeleccionar?.(juego);
            }
          }}
          className="position-relative"
          style={{ cursor: "pointer" }}
        >
          <img
            src={juego.imagen}
            className="card-img-top"
            alt={juego.nombre}
            style={{ height: "160px", objectFit: "cover", width: "100%" }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/Assets/logo.png";
            }}
          />
          {tieneDescuento && (
            <span className="badge bg-success position-absolute top-0 end-0 m-2">
              -{juego.descuento}%
            </span>
          )}
          {juego.precio === 0 && (
            <span className="badge bg-info text-dark position-absolute top-0 end-0 m-2">
              FREE
            </span>
          )}
        </div>
        <div className="card-body d-flex flex-column p-3">
          <h6
            className="card-title fw-bold text-truncate mb-2"
            role="button"
            tabIndex={0}
            style={{ cursor: "pointer" }}
            onClick={() => alSeleccionar?.(juego)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                alSeleccionar?.(juego);
              }
            }}
          >
            {juego.nombre}
          </h6>
          <div className="mb-2">
            {juego.etiquetas.map((tag) => (
              <Insignia key={tag} clase="badge bg-secondary me-1">
                {tag}
              </Insignia>
            ))}
          </div>
          <p className="small text-white-50 text-truncate mb-3">
            {juego.descripcion}
          </p>
          <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top border-secondary border-opacity-25">
            <div>
              {tieneDescuento && (
                <small className="text-white-50 text-decoration-line-through d-block">
                  {formatoPesos(precioAntes)}
                </small>
              )}
              <span
                className={`fs-6 fw-bold ${
                  juego.precio === 0 ? "text-info" : "text-light"
                }`}
              >
                {formatoPesos(juego.precio)}
              </span>
            </div>
            <Boton
              clase={`btn btn-sm px-3 ${
                agotado ? "btn-secondary" : "btn-morado"
              }`}
              deshabilitado={agotado}
              alHacerClick={() => alComprar?.(juego)}
            >
              {agotado ? "Agotado" : "Comprar"}
            </Boton>
          </div>
        </div>
      </article>
    </div>
  );
}

export default TarjetaJuego;
