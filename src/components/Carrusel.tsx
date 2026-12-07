import { useState } from "react";
import type { Juego } from "../services/api";
import { formatoPesos, porcentajeDescuento } from "../services/validations";
import Boton from "./Boton";
import Insignia from "./Insignia";

interface Props {
  juegosDestacados: Juego[];
  alSeleccionar?: (juego: Juego) => void;
  alComprar?: (juego: Juego) => void;
}

function Carrusel({ juegosDestacados, alSeleccionar, alComprar }: Props) {
  const [indice, setIndice] = useState(0);
  const [capturaHover, setCapturaHover] = useState<string | null>(null);

  if (juegosDestacados.length === 0) return null;

  const indiceSeguro = indice % juegosDestacados.length;
  const juego = juegosDestacados[indiceSeguro];
  const pct = porcentajeDescuento(juego.precio, juego.precioNormal);
  const agotado = juego.stock <= 0;

  const miniaturas = [juego.imagen, juego.gameplay].filter(
    (src, idx, arr) => Boolean(src) && arr.indexOf(src) === idx
  );

  const cambiarSlide = (nuevo: number) => {
    const total = juegosDestacados.length;
    setIndice((nuevo + total) % total);
    setCapturaHover(null);
  };

  return (
    <section className="mb-5" aria-label="Destacados y recomendados">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h5 text-uppercase fw-bold text-white mb-0">
          Destacados y Recomendados
        </h2>
        <div className="d-flex gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-light px-3"
            aria-label="Juego destacado anterior"
            onClick={() => cambiarSlide(indiceSeguro - 1)}
          >
            &lsaquo;
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-light px-3"
            aria-label="Siguiente juego destacado"
            onClick={() => cambiarSlide(indiceSeguro + 1)}
          >
            &rsaquo;
          </button>
        </div>
      </div>

      <div className="vitrina-featured rounded overflow-hidden">
        <div className="row g-0">
          <div
            className="col-lg-8"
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
            <img
              src={capturaHover || juego.imagen}
              alt={juego.nombre}
              className="vitrina-main-img"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/Assets/logo.png";
              }}
            />
          </div>

          <div className="col-lg-4 p-3 p-md-4 d-flex flex-column justify-content-between">
            <div>
              <h3
                className="h4 fw-bold text-white mb-2"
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
              </h3>

              {miniaturas.length > 0 && (
                <div
                  className="row g-2 mb-3"
                  onMouseLeave={() => setCapturaHover(null)}
                >
                  {miniaturas.map((src, i) => (
                    <div key={src} className="col-6">
                      <img
                        src={src}
                        alt={`${juego.nombre} vista ${i + 1}`}
                        className={`vitrina-thumb rounded ${
                          (capturaHover || juego.imagen) === src ? "activa" : ""
                        }`}
                        onMouseEnter={() => setCapturaHover(src)}
                        onClick={() => alSeleccionar?.(juego)}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/Assets/logo.png";
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              <p className="text-light small mb-3">{juego.descripcion}</p>

              <div className="mb-3">
                {juego.etiquetas.map((tag) => (
                  <Insignia key={tag} clase="badge bg-secondary me-1">
                    {tag}
                  </Insignia>
                ))}
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary border-opacity-25">
              <div className="d-flex align-items-center gap-2">
                {pct > 0 && <span className="descuento-box">-{pct}%</span>}
                <div>
                  {pct > 0 && (
                    <small className="text-white-50 text-decoration-line-through d-block">
                      {formatoPesos(juego.precioNormal)}
                    </small>
                  )}
                  <span className="fw-bold fs-5 text-white">
                    {formatoPesos(juego.precio)}
                  </span>
                </div>
              </div>

              <Boton
                clase={`btn btn-sm px-3 py-2 ${
                  agotado ? "btn-secondary" : "btn-morado"
                }`}
                deshabilitado={agotado}
                alHacerClick={() => alComprar?.(juego)}
              >
                {agotado ? "Agotado" : "Comprar"}
              </Boton>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-center gap-2 mt-3">
        {juegosDestacados.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`indicador-dot rounded-1 ${
              idx === indiceSeguro ? "activo" : ""
            }`}
            aria-label={`Ver destacado ${item.nombre}`}
            onClick={() => cambiarSlide(idx)}
          />
        ))}
      </div>
    </section>
  );
}

export default Carrusel;
