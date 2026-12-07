import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import type {
  Boleta,
  CheckoutPayload,
  ItemCarrito,
  Usuario,
} from "../services/api";
import { REGIONES_CHILE } from "../data/chile-data";
import { formatoFechaHora, formatoPesos } from "../services/validations";
import Boton from "./Boton";
import Alerta from "./Alerta";

interface Props {
  usuarioActual: Usuario | null;
  carrito: ItemCarrito[];
  alConfirmarPago: (payload: CheckoutPayload) => Promise<Boleta>;
}

function Checkout({ usuarioActual, carrito, alConfirmarPago }: Props) {
  const [region, setRegion] = useState(usuarioActual?.region || "");
  const [comuna, setComuna] = useState(usuarioActual?.comuna || "");
  const [direccion, setDireccion] = useState(usuarioActual?.direccion || "");
  const [indicaciones, setIndicaciones] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);
  const [boletaEmitida, setBoletaEmitida] = useState<Boleta | null>(null);
  const [errorPago, setErrorPago] = useState<string | null>(null);

  const comunasDisponibles =
    REGIONES_CHILE.find((r) => r.id === region)?.comunas || [];

  const totalCarrito = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  if (!usuarioActual) {
    return (
      <section className="my-5 text-center">
        <div className="card card-admin p-5 mx-auto" style={{ maxWidth: "600px" }}>
          <h2 className="fw-bold text-white mb-3">Inicia sesión para finalizar tu compra</h2>
          <p className="text-white-50 mb-4">
            Debes acceder con tu cuenta para autocompletar tus datos y emitir la boleta electrónica.
          </p>
          <div>
            <Link to="/login" className="btn btn-morado px-4 py-2">
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Vista: Compra exitosa con resumen de boleta (Anexo 1 pág. 26)
  if (boletaEmitida) {
    const regionNombre =
      REGIONES_CHILE.find((r) => r.id === boletaEmitida.regionEntrega)?.nombre ||
      boletaEmitida.regionEntrega;

    return (
      <section className="my-5">
        <div className="card card-admin p-4 p-md-5 mx-auto" style={{ maxWidth: "850px" }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom border-secondary pb-3 mb-4 gap-2">
            <div>
              <span className="badge bg-success mb-2">Compra Exitosa</span>
              <h2 className="fw-bold text-white mb-0">
                Se ha realizado la compra #{boletaEmitida.numeroOrden}
              </h2>
            </div>
            <small className="text-white-50">
              Emitida: {formatoFechaHora(boletaEmitida.fecha)}
            </small>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <strong className="text-white-50 d-block small">Cliente</strong>
              <span className="text-white">{boletaEmitida.nombreCliente}</span>
            </div>
            <div className="col-md-6">
              <strong className="text-white-50 d-block small">Correo</strong>
              <span className="text-white">{boletaEmitida.correoCliente}</span>
            </div>
            <div className="col-md-6">
              <strong className="text-white-50 d-block small">Dirección de entrega</strong>
              <span className="text-white">{boletaEmitida.direccionEntrega}</span>
            </div>
            <div className="col-md-6">
              <strong className="text-white-50 d-block small">Región / Comuna</strong>
              <span className="text-white">
                {regionNombre} — {boletaEmitida.comunaEntrega}
              </span>
            </div>
            {boletaEmitida.indicaciones && (
              <div className="col-12">
                <strong className="text-white-50 d-block small">Indicaciones</strong>
                <span className="text-white">{boletaEmitida.indicaciones}</span>
              </div>
            )}
          </div>

          <div className="table-responsive mb-4">
            <table className="table table-admin align-middle mb-0">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th className="text-center">Precio</th>
                  <th className="text-center">Cantidad</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {boletaEmitida.detalles.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <code className="text-warning">{d.codigoJuego}</code>
                    </td>
                    <td className="fw-bold text-white">{d.nombreJuego}</td>
                    <td className="text-center">{formatoPesos(d.precioUnitario)}</td>
                    <td className="text-center">{d.cantidad}</td>
                    <td className="text-end fw-bold text-warning">
                      {formatoPesos(d.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center pt-3 border-top border-secondary gap-3">
            <h4 className="mb-0 text-white">
              Total pagado:{" "}
              <span className="text-warning fw-bold">
                {formatoPesos(boletaEmitida.total)}
              </span>
            </h4>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => window.print()}
              >
                Imprimir Boleta
              </button>
              <Link to="/productos" className="btn btn-morado">
                Seguir Comprando
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Vista: No se pudo realizar el pago (Anexo 1 pág. 27)
  if (errorPago) {
    return (
      <section className="my-5">
        <div className="card card-admin p-4 p-md-5 mx-auto" style={{ maxWidth: "750px" }}>
          <div className="text-center mb-4">
            <span className="badge bg-danger mb-2">Error en la Transacción</span>
            <h2 className="fw-bold text-white">No se pudo realizar el pago</h2>
            <p className="text-danger mt-2 mb-0">{errorPago}</p>
          </div>

          <div className="d-flex justify-content-center gap-3 mt-4">
            <button
              type="button"
              className="btn btn-morado px-4 py-2"
              onClick={() => setErrorPago(null)}
            >
              Volver a Intentar el Pago
            </button>
            <Link to="/productos" className="btn btn-outline-light px-4 py-2">
              Volver al Catálogo
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (carrito.length === 0) {
    return (
      <section className="my-5 text-center">
        <div className="card card-admin p-5 mx-auto" style={{ maxWidth: "600px" }}>
          <h2 className="fw-bold text-white mb-3">Tu carrito está vacío</h2>
          <p className="text-white-50 mb-4">
            Agrega al menos un videojuego antes de proceder al pago.
          </p>
          <div>
            <Link to="/productos" className="btn btn-morado px-4 py-2">
              Ir al Catálogo
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const manejarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorValidacion(null);

    const dirLimpia = direccion.trim();
    const indLimpia = indicaciones.trim();

    if (!region) {
      setErrorValidacion("Debes seleccionar una región de entrega.");
      return;
    }
    if (!comuna) {
      setErrorValidacion("Debes seleccionar una comuna de entrega.");
      return;
    }
    if (!dirLimpia || dirLimpia.length > 300) {
      setErrorValidacion(
        "La dirección de entrega es obligatoria y no puede superar los 300 caracteres."
      );
      return;
    }
    if (indLimpia.length > 300) {
      setErrorValidacion("Las indicaciones no pueden superar los 300 caracteres.");
      return;
    }

    setProcesando(true);
    try {
      const boleta = await alConfirmarPago({
        direccionEntrega: dirLimpia,
        regionEntrega: region,
        comunaEntrega: comuna,
        indicaciones: indLimpia,
      });
      setBoletaEmitida(boleta);
    } catch (err) {
      setErrorPago(
        err instanceof Error
          ? err.message
          : "Ocurrió un problema al procesar el pago en el servidor."
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section className="my-5">
      <div className="card card-admin p-4 p-md-5 mx-auto" style={{ maxWidth: "900px" }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom border-secondary pb-3 mb-4 gap-2">
          <div>
            <h2 className="fw-bold text-white mb-1">Checkout — Finalizar Compra</h2>
            <small className="text-white-50">
              Tus datos de cliente se completaron automáticamente desde tu cuenta activa.
            </small>
          </div>
          <span className="badge bg-primary fs-6">
            Total a pagar: {formatoPesos(totalCarrito)}
          </span>
        </div>

        <div className="table-responsive mb-4">
          <table className="table table-admin align-middle mb-0">
            <thead>
              <tr>
                <th>Producto</th>
                <th className="text-center">Precio</th>
                <th className="text-center">Cantidad</th>
                <th className="text-end">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {carrito.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="foto-juego-thumb me-3 rounded"
                      />
                      <span className="fw-bold text-white">{item.nombre}</span>
                    </div>
                  </td>
                  <td className="text-center">{formatoPesos(item.precio)}</td>
                  <td className="text-center">{item.cantidad}</td>
                  <td className="text-end fw-bold text-warning">
                    {formatoPesos(item.precio * item.cantidad)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {errorValidacion && (
          <Alerta tipo="danger" alCerrar={() => setErrorValidacion(null)}>
            {errorValidacion}
          </Alerta>
        )}

        <form onSubmit={(e) => void manejarSubmit(e)}>
          <h4 className="fw-bold text-white mb-3">Información del Cliente</h4>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <label htmlFor="chk-nombre" className="form-label text-light">
                Nombre
              </label>
              <input
                id="chk-nombre"
                type="text"
                className="form-control"
                value={usuarioActual.nombre}
                disabled
              />
            </div>
            <div className="col-md-4">
              <label htmlFor="chk-apellidos" className="form-label text-light">
                Apellidos
              </label>
              <input
                id="chk-apellidos"
                type="text"
                className="form-control"
                value={usuarioActual.apellidos}
                disabled
              />
            </div>
            <div className="col-md-4">
              <label htmlFor="chk-correo" className="form-label text-light">
                Correo
              </label>
              <input
                id="chk-correo"
                type="email"
                className="form-control"
                value={usuarioActual.correo}
                disabled
              />
            </div>
          </div>

          <h4 className="fw-bold text-white mb-3">Dirección de Entrega y Facturación</h4>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label htmlFor="chk-region" className="form-label text-light">
                Región
              </label>
              <select
                id="chk-region"
                className="form-select"
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setComuna("");
                }}
                required
              >
                <option value="">Selecciona una región...</option>
                {REGIONES_CHILE.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label htmlFor="chk-comuna" className="form-label text-light">
                Comuna
              </label>
              <select
                id="chk-comuna"
                className="form-select"
                value={comuna}
                onChange={(e) => setComuna(e.target.value)}
                disabled={!region}
                required
              >
                <option value="">
                  {region
                    ? "Selecciona una comuna..."
                    : "Primero selecciona una región"}
                </option>
                {comunasDisponibles.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label htmlFor="chk-direccion" className="form-label text-light">
                Calle y Número (máx. 300 caracteres)
              </label>
              <input
                id="chk-direccion"
                type="text"
                className="form-control"
                maxLength={300}
                autoComplete="street-address"
                placeholder="Ej: Av. Siempre Viva 742, Depto 302"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                required
              />
            </div>

            <div className="col-12">
              <label htmlFor="chk-indicaciones" className="form-label text-light">
                Indicaciones adicionales (opcional)
              </label>
              <textarea
                id="chk-indicaciones"
                className="form-control"
                rows={2}
                maxLength={300}
                placeholder="Ej: Enviar copia de respaldo al correo secundario."
                value={indicaciones}
                onChange={(e) => setIndicaciones(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <Link to="/productos" className="btn btn-outline-light px-4 py-2">
              Seguir Comprando
            </Link>
            <Boton
              tipo="submit"
              clase="btn btn-morado px-5 py-2 fw-bold"
              deshabilitado={procesando}
            >
              {procesando
                ? "Procesando pago..."
                : `Pagar Ahora ${formatoPesos(totalCarrito)}`}
            </Boton>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Checkout;
