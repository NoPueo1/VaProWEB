import { useState } from "react";
import type { FormEvent } from "react";
import { validarCorreo } from "../services/validations";
import Alerta from "./Alerta";
import Boton from "./Boton";

function Contacto() {
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");

  const manejarEnvio = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviado(false);

    const nombreTrim = nombre.trim();
    const correoTrim = correo.trim();
    const mensajeTrim = mensaje.trim();

    if (!nombreTrim || nombreTrim.length > 100) {
      setError("El nombre es obligatorio y no puede superar los 100 caracteres.");
      return;
    }

    if (!validarCorreo(correoTrim)) {
      setError(
        "El correo debe pertenecer a @duoc.cl, @profesor.duoc.cl o @gmail.com (máx. 100 caracteres)."
      );
      return;
    }

    if (!asunto) {
      setError("Debes seleccionar un motivo de contacto.");
      return;
    }

    if (!mensajeTrim || mensajeTrim.length > 500) {
      setError(
        "El comentario es obligatorio y no puede superar los 500 caracteres."
      );
      return;
    }

    setEnviado(true);
    setNombre("");
    setCorreo("");
    setAsunto("");
    setMensaje("");
  };

  return (
    <section className="my-5">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-white">Contáctanos</h1>
        <p className="lead text-white-50">
          ¿Tienes dudas, problemas con un juego o propuestas de negocio? Escríbenos.
        </p>
      </div>

      <div className="row g-5">
        <div className="col-lg-5">
          <div className="card card-admin p-4 rounded-3 h-100">
            <h3 className="fw-bold text-white mb-4 border-bottom border-secondary pb-2">
              Información
            </h3>

            <ul className="list-unstyled text-light fs-5">
              <li className="mb-4">
                <strong>Ubicación:</strong>
                <br />
                <span className="text-white-50">
                  Sede Duoc UC, Concepción, Chile
                </span>
              </li>
              <li className="mb-4">
                <strong>Correo de Soporte:</strong>
                <br />
                <span className="text-white-50">ayuda@vapro.cl</span>
              </li>
            </ul>

            <div
              className="mt-5 p-3 rounded-2 border border-secondary border-opacity-25"
              style={{ backgroundColor: "#14111f" }}
            >
              <h5 className="text-white fw-bold">Horario de Atención:</h5>
              <p className="text-white-50 mb-0">
                Lunes a Viernes: 09:00 - 18:00 hrs.
              </p>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card card-admin p-4 p-md-5 rounded-3">
            <h3 className="fw-bold text-white mb-4">Envíanos un mensaje</h3>

            {enviado && (
              <Alerta tipo="success" alCerrar={() => setEnviado(false)}>
                Mensaje enviado con éxito. Responderemos a la brevedad.
              </Alerta>
            )}

            {error && (
              <Alerta tipo="danger" alCerrar={() => setError(null)}>
                {error}
              </Alerta>
            )}

            <form onSubmit={manejarEnvio} noValidate>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label htmlFor="contacto-nombre" className="form-label text-light">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="contacto-nombre"
                    placeholder="Ej. Gordon Freeman"
                    maxLength={100}
                    autoComplete="name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                  <small className="form-text text-white-50">
                    Requerido (máx. 100 caracteres)
                  </small>
                </div>
                <div className="col-md-6">
                  <label htmlFor="contacto-correo" className="form-label text-light">
                    Correo institucional
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="contacto-correo"
                    placeholder="usuario@duoc.cl"
                    maxLength={100}
                    autoComplete="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    required
                  />
                  <small className="form-text text-white-50">
                    @duoc.cl, @profesor.duoc.cl o @gmail.com
                  </small>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="contacto-asunto" className="form-label text-light">
                  Motivo del contacto
                </label>
                <select
                  className="form-select"
                  id="contacto-asunto"
                  value={asunto}
                  onChange={(e) => setAsunto(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Selecciona una opción...
                  </option>
                  <option value="soporte">Soporte técnico o Reembolsos</option>
                  <option value="desarrollador">
                    Soy desarrollador (Quiero publicar un juego)
                  </option>
                  <option value="negocios">Propuesta de negocios</option>
                  <option value="otros">Otros</option>
                </select>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  <label htmlFor="contacto-mensaje" className="form-label text-light">
                    Comentario
                  </label>
                  <small className="text-white-50">
                    {mensaje.length}/500
                  </small>
                </div>
                <textarea
                  className="form-control"
                  id="contacto-mensaje"
                  rows={5}
                  maxLength={500}
                  placeholder="Detalla tu consulta aquí (máximo 500 caracteres)..."
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  required
                />
              </div>

              <Boton
                tipo="submit"
                clase="btn btn-morado px-5 py-2 fw-bold"
              >
                Enviar Mensaje
              </Boton>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contacto;
