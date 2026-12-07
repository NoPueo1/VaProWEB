import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { validarCorreo, validarPassword } from "../services/validations";
import {
  loginApi,
  tieneAccesoPanel,
  type Usuario,
} from "../services/api";
import Boton from "./Boton";

interface Props {
  alIniciarSesionExitoso: (usuario: Usuario, destino: string) => void;
}

interface LocationState {
  mensajeExito?: string;
}

function Login({ alIniciarSesionExitoso }: Props) {
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const manejarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailTrim = email.trim();
    const passTrim = password.trim();

    if (!validarCorreo(emailTrim)) {
      setError(
        "El correo debe ser institucional (@duoc.cl, @profesor.duoc.cl o @gmail.com)."
      );
      return;
    }

    if (!validarPassword(passTrim)) {
      setError("La contraseña debe tener entre 4 y 10 caracteres.");
      return;
    }

    setCargando(true);
    try {
      const sesion = await loginApi(emailTrim, passTrim);
      const destino = tieneAccesoPanel(sesion.usuario) ? "/admin" : "/";
      alIniciarSesionExitoso(sesion.usuario, destino);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo iniciar sesión. Verifica tus credenciales."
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
      <div className="col-md-6 col-lg-5">
        <div className="card card-admin p-4 p-md-5 rounded-3">
          <div className="text-center mb-4">
            <img
              src="/Assets/logo.png"
              alt="Logo Vapro"
              width="80"
              className="mb-3"
            />
            <h2 className="fw-bold text-white">Iniciar Sesión</h2>
            <p className="text-white-50">Ingresa tus datos para acceder</p>
          </div>

          {state?.mensajeExito && !error && (
            <div className="alert alert-success py-2 small" role="alert">
              {state.mensajeExito}
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={(e) => void manejarSubmit(e)} noValidate>
            <div className="mb-3">
              <label htmlFor="loginEmail" className="form-label text-light">
                Correo Institucional
              </label>
              <input
                type="email"
                className="form-control"
                id="loginEmail"
                placeholder="ejemplo@duoc.cl"
                maxLength={100}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <small className="form-text text-white-50">
                Permitidos: @duoc.cl, @profesor.duoc.cl o @gmail.com
              </small>
            </div>

            <div className="mb-4">
              <label htmlFor="loginPassword" className="form-label text-light">
                Contraseña
              </label>
              <input
                type="password"
                className="form-control"
                id="loginPassword"
                placeholder="••••••••"
                minLength={4}
                maxLength={10}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <small className="form-text text-white-50">
                Entre 4 y 10 caracteres
              </small>
            </div>

            <Boton
              tipo="submit"
              clase="btn btn-morado w-100 fw-bold mb-3 py-2"
              deshabilitado={cargando}
            >
              {cargando ? "Validando..." : "Ingresar"}
            </Boton>

            <div className="text-center text-light mb-3">
              ¿No tienes cuenta?{" "}
              <Link
                to="/registro"
                className="text-primary text-decoration-none fw-bold"
              >
                Regístrate aquí
              </Link>
            </div>

            <div
              className="p-3 rounded-2 border border-secondary border-opacity-25 text-center"
              style={{ backgroundColor: "#14111f" }}
            >
              <small className="text-white-50 d-block mb-2">
                Cuentas de prueba en PostgreSQL (Clave: <strong>1234</strong>):
              </small>
              <div className="d-flex flex-wrap justify-content-center gap-1">
                <span className="badge bg-danger">Admin: admin@duoc.cl</span>
                <span className="badge bg-info text-dark">
                  Vendedor: carlos.vargas@profesor.duoc.cl
                </span>
                <span className="badge bg-secondary">
                  Cliente: matias.perez@gmail.com
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Login;
