import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  validarRut,
  validarCorreo,
  validarPassword,
} from "../services/validations";
import { registrarApi } from "../services/api";
import { REGIONES_CHILE } from "../data/chile-data";
import Boton from "./Boton";

function Registro() {
  const navigate = useNavigate();
  const [run, setRun] = useState("");
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [region, setRegion] = useState("");
  const [comuna, setComuna] = useState("");
  const [direccion, setDireccion] = useState("");
  const [terminos, setTerminos] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const comunasDisponibles =
    REGIONES_CHILE.find((r) => r.id === region)?.comunas || [];

  const manejarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const runLimpio = run.trim().toUpperCase();
    const emailTrim = email.trim();
    const nombreTrim = nombre.trim();
    const apellidoTrim = apellido.trim();
    const direccionTrim = direccion.trim();

    if (!terminos) {
      setError("Debes aceptar los Términos y Condiciones para registrarte.");
      return;
    }

    if (!validarRut(runLimpio)) {
      setError(
        "El RUN no es válido. Ingresa de 7 a 9 caracteres sin puntos ni guion (ej: 19011022K)."
      );
      return;
    }

    if (!validarCorreo(emailTrim)) {
      setError(
        "El correo debe ser institucional (@duoc.cl, @profesor.duoc.cl o @gmail.com)."
      );
      return;
    }

    if (!nombreTrim || nombreTrim.length > 50) {
      setError("El nombre es obligatorio y no puede superar los 50 caracteres.");
      return;
    }

    if (!apellidoTrim || apellidoTrim.length > 100) {
      setError(
        "Los apellidos son obligatorios y no pueden superar los 100 caracteres."
      );
      return;
    }

    if (!validarPassword(password)) {
      setError("La contraseña debe tener entre 4 y 10 caracteres.");
      return;
    }

    if (password.trim() !== passwordConfirm.trim()) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (!region) {
      setError("Debes seleccionar una región.");
      return;
    }

    if (!comuna) {
      setError("Debes seleccionar una comuna.");
      return;
    }

    if (!direccionTrim || direccionTrim.length > 300) {
      setError(
        "La dirección es obligatoria y no puede superar los 300 caracteres."
      );
      return;
    }

    setCargando(true);
    try {
      await registrarApi({
        run: runLimpio,
        nombre: nombreTrim,
        apellidos: apellidoTrim,
        correo: emailTrim,
        password: password.trim(),
        fechaNacimiento,
        telefono: telefono.trim(),
        region,
        comuna,
        direccion: direccionTrim,
      });

      navigate("/login", {
        state: {
          mensajeExito:
            "¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.",
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo completar el registro."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <section
      className="my-5 d-flex justify-content-center align-items-center"
      style={{ minHeight: "60vh" }}
    >
      <div className="col-md-8 col-lg-6">
        <div className="card card-admin p-4 p-md-5 rounded-3">
          <div className="text-center mb-4">
            <img
              src="/Assets/logo.png"
              alt="Logo Vapro"
              width="80"
              className="mb-3"
            />
            <h2 className="fw-bold text-white">Crear Cuenta</h2>
            <p className="text-white-50">
              Únete a la mejor comunidad gamer de Chile
            </p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={(e) => void manejarSubmit(e)} noValidate>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="regRun" className="form-label text-light">
                  RUN
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="regRun"
                  placeholder="19011022K"
                  minLength={7}
                  maxLength={9}
                  autoComplete="off"
                  value={run}
                  onChange={(e) => setRun(e.target.value)}
                  required
                />
                <small className="form-text text-white-50">
                  Sin puntos ni guion (7 a 9 caracteres)
                </small>
              </div>
              <div className="col-md-6">
                <label htmlFor="regEmail" className="form-label text-light">
                  Correo Institucional
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="regEmail"
                  placeholder="usuario@duoc.cl"
                  maxLength={100}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <small className="form-text text-white-50">
                  @duoc.cl, @profesor.duoc.cl o @gmail.com
                </small>
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="regNombre" className="form-label text-light">
                  Nombre
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="regNombre"
                  placeholder="Gordon"
                  maxLength={50}
                  autoComplete="given-name"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="regApellido" className="form-label text-light">
                  Apellidos
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="regApellido"
                  placeholder="Freeman"
                  maxLength={100}
                  autoComplete="family-name"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="regPassword" className="form-label text-light">
                  Contraseña
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="regPassword"
                  placeholder="••••••••"
                  minLength={4}
                  maxLength={10}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <small className="form-text text-white-50">
                  Entre 4 y 10 caracteres
                </small>
              </div>
              <div className="col-md-6">
                <label
                  htmlFor="regPasswordConfirm"
                  className="form-label text-light"
                >
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="regPasswordConfirm"
                  placeholder="••••••••"
                  minLength={4}
                  maxLength={10}
                  autoComplete="new-password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="regFecha" className="form-label text-light">
                  Fecha de Nacimiento (opcional)
                </label>
                <input
                  type="date"
                  className="form-control"
                  id="regFecha"
                  autoComplete="bday"
                  value={fechaNacimiento}
                  onChange={(e) => setFechaNacimiento(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="regTelefono" className="form-label text-light">
                  Teléfono (opcional)
                </label>
                <input
                  type="tel"
                  className="form-control"
                  id="regTelefono"
                  placeholder="+56 9 1234 5678"
                  autoComplete="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="regRegion" className="form-label text-light">
                  Región
                </label>
                <select
                  className="form-select"
                  id="regRegion"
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
                <label htmlFor="regComuna" className="form-label text-light">
                  Comuna
                </label>
                <select
                  className="form-select"
                  id="regComuna"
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
            </div>

            <div className="mb-4">
              <label htmlFor="regDireccion" className="form-label text-light">
                Dirección
              </label>
              <input
                type="text"
                className="form-control"
                id="regDireccion"
                placeholder="Av. Siempre Viva 742"
                maxLength={300}
                autoComplete="street-address"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                required
              />
              <small className="form-text text-white-50">
                Requerida (máx. 300 caracteres)
              </small>
            </div>

            <div className="form-check mb-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="terms"
                checked={terminos}
                onChange={(e) => setTerminos(e.target.checked)}
                required
              />
              <label className="form-check-label text-light" htmlFor="terms">
                Acepto los{" "}
                <Link
                  to="/terminos"
                  target="_blank"
                  className="text-primary text-decoration-none"
                >
                  Términos y Condiciones
                </Link>
              </label>
            </div>

            <Boton
              tipo="submit"
              clase="btn btn-morado w-100 fw-bold mb-3 py-2"
              deshabilitado={cargando}
            >
              {cargando ? "Creando cuenta..." : "Registrarse"}
            </Boton>

            <div className="text-center text-light">
              ¿Ya tienes una cuenta?{" "}
              <Link
                to="/login"
                className="text-primary text-decoration-none fw-bold"
              >
                Inicia sesión aquí
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Registro;
