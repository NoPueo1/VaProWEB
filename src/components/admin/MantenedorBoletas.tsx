import { useState, useEffect } from "react";
import { obtenerBoletasApi, type Boleta } from "../../services/api";
import { REGIONES_CHILE } from "../../data/chile-data";
import { formatoFechaHora, formatoPesos } from "../../services/validations";
import Insignia from "../Insignia";

function MantenedorBoletas() {
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [boletaDetalle, setBoletaDetalle] = useState<Boleta | null>(null);

  useEffect(() => {
    let activo = true;
    obtenerBoletasApi()
      .then((lista) => {
        if (activo) {
          setBoletas(lista);
          setError(null);
        }
      })
      .catch((err) => {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las órdenes."
          );
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const termino = busqueda.trim().toLowerCase();
  const boletasFiltradas = boletas.filter(
    (b) =>
      b.numeroOrden.toLowerCase().includes(termino) ||
      b.nombreCliente.toLowerCase().includes(termino) ||
      b.correoCliente.toLowerCase().includes(termino)
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold mb-0 text-white">Órdenes y Boletas</h3>
          <small className="text-white-50">
            {boletas.length} compras registradas en PostgreSQL
          </small>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small" role="alert">
          {error}
        </div>
      )}

      <div className="card card-admin mb-3 shadow-sm">
        <div className="card-body py-2 px-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-6">
              <label htmlFor="buscar-boleta" className="visually-hidden">
                Buscar boleta
              </label>
              <input
                id="buscar-boleta"
                type="search"
                className="form-control form-control-sm"
                placeholder="Buscar por N° de orden, cliente o correo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card card-admin shadow-sm mb-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-admin table-hover mb-0">
              <thead>
                <tr>
                  <th>N° Orden</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Ítems</th>
                  <th>Total</th>
                  <th className="text-end" style={{ width: "130px" }}>
                    Detalle
                  </th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={6} className="text-center text-white-50 py-4">
                      Cargando órdenes...
                    </td>
                  </tr>
                ) : boletasFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-white-50 py-4">
                      No se encontraron órdenes registradas.
                    </td>
                  </tr>
                ) : (
                  boletasFiltradas.map((b) => {
                    const unidades = b.detalles.reduce(
                      (acc, d) => acc + d.cantidad,
                      0
                    );
                    return (
                      <tr key={b.id}>
                        <td>
                          <code className="text-warning bg-black bg-opacity-50 px-2 py-1 rounded">
                            {b.numeroOrden}
                          </code>
                        </td>
                        <td className="text-light small">
                          {formatoFechaHora(b.fecha)}
                        </td>
                        <td>
                          <strong className="text-white d-block">
                            {b.nombreCliente}
                          </strong>
                          <small>{b.correoCliente}</small>
                        </td>
                        <td>
                          <Insignia clase="badge bg-secondary">
                            {unidades} {unidades === 1 ? "copia" : "copias"}
                          </Insignia>
                        </td>
                        <td>
                          <span className="text-warning fw-bold">
                            {formatoPesos(b.total)}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info"
                            onClick={() => setBoletaDetalle(b)}
                          >
                            Ver Boleta
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {boletaDetalle && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content modal-admin text-white">
              <div className="modal-header card-header-morado d-flex justify-content-between align-items-center">
                <h5 className="modal-title mb-0">
                  Boleta #{boletaDetalle.numeroOrden}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setBoletaDetalle(null)}
                />
              </div>

              <div className="modal-body p-4">
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <small className="text-white-50 d-block">Cliente</small>
                    <strong>{boletaDetalle.nombreCliente}</strong>
                  </div>
                  <div className="col-md-6">
                    <small className="text-white-50 d-block">Correo</small>
                    <span>{boletaDetalle.correoCliente}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-white-50 d-block">Fecha de compra</small>
                    <span>{formatoFechaHora(boletaDetalle.fecha)}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-white-50 d-block">Región / Comuna</small>
                    <span>
                      {REGIONES_CHILE.find(
                        (r) => r.id === boletaDetalle.regionEntrega
                      )?.nombre || boletaDetalle.regionEntrega}{" "}
                      — {boletaDetalle.comunaEntrega}
                    </span>
                  </div>
                  <div className="col-12">
                    <small className="text-white-50 d-block">
                      Dirección de entrega
                    </small>
                    <span>{boletaDetalle.direccionEntrega}</span>
                  </div>
                  {boletaDetalle.indicaciones && (
                    <div className="col-12">
                      <small className="text-white-50 d-block">Indicaciones</small>
                      <span>{boletaDetalle.indicaciones}</span>
                    </div>
                  )}
                </div>

                <div className="table-responsive">
                  <table className="table table-admin align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Videojuego</th>
                        <th className="text-center">Precio Unit.</th>
                        <th className="text-center">Cant.</th>
                        <th className="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boletaDetalle.detalles.map((d) => (
                        <tr key={d.id}>
                          <td>
                            <code className="text-warning">{d.codigoJuego}</code>
                          </td>
                          <td className="fw-bold">{d.nombreJuego}</td>
                          <td className="text-center">
                            {formatoPesos(d.precioUnitario)}
                          </td>
                          <td className="text-center">{d.cantidad}</td>
                          <td className="text-end text-warning fw-bold">
                            {formatoPesos(d.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="text-end mt-3 pt-3 border-top border-secondary">
                  <h4 className="mb-0">
                    Total Boleta:{" "}
                    <span className="text-warning fw-bold">
                      {formatoPesos(boletaDetalle.total)}
                    </span>
                  </h4>
                </div>
              </div>

              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => setBoletaDetalle(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MantenedorBoletas;
