import { useState, useEffect, useCallback } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Inicio from "./components/Inicio";
import Catalogo from "./components/Catalogo";
import Categorias from "./components/Categorias";
import Ofertas from "./components/Ofertas";
import Checkout from "./components/Checkout";
import SobreNosotros from "./components/SobreNosotros";
import Contacto from "./components/Contacto";
import Blog from "./components/Blog";
import Login from "./components/Login";
import Registro from "./components/Registro";
import TerminosCondiciones from "./components/TerminosCondiciones";
import AdminPanel from "./components/admin/AdminPanel";
import ModalDetalle from "./components/ModalDetalle";
import CarritoModal from "./components/CarritoModal";
import Alerta from "./components/Alerta";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import PaginaNoEncontrada from "./components/PaginaNoEncontrada";
import {
  obtenerJuegosApi,
  obtenerCarritoApi,
  agregarAlCarritoApi,
  eliminarDelCarritoApi,
  cambiarCantidadCarritoApi,
  vaciarCarritoApi,
  finalizarCompraApi,
  cantidadTotalCarrito,
  getCurrentUser,
  logoutUser,
  SESION_EXPIRADA_EVENT,
  type Boleta,
  type CheckoutPayload,
  type Juego,
  type ItemCarrito,
  type Usuario,
} from "./services/api";

function App() {
  const navigate = useNavigate();

  const [juegos, setJuegos] = useState<Juego[]>([]);
  const [cargandoJuegos, setCargandoJuegos] = useState<boolean>(true);
  const [errorJuegos, setErrorJuegos] = useState<string | null>(null);
  const [recargaCatalogo, setRecargaCatalogo] = useState<number>(0);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [carritoAbierto, setCarritoAbierto] = useState<boolean>(false);
  const [juegoSeleccionado, setJuegoSeleccionado] = useState<Juego | null>(null);
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(() =>
    getCurrentUser()
  );
  const [alerta, setAlerta] = useState<{
    tipo: "success" | "danger" | "warning" | "info";
    mensaje: string;
  } | null>(null);

  const mostrarAlerta = useCallback(
    (tipo: "success" | "danger" | "warning" | "info", mensaje: string) => {
      setAlerta({ tipo, mensaje });
      setTimeout(() => setAlerta(null), 4000);
    },
    []
  );

  useEffect(() => {
    const manejarExpiracion = () => {
      setUsuarioActual(null);
      setCarrito([]);
      mostrarAlerta(
        "warning",
        "Tu sesión ha expirado. Por favor inicia sesión nuevamente."
      );
      navigate("/login");
    };

    window.addEventListener(SESION_EXPIRADA_EVENT, manejarExpiracion);
    return () => {
      window.removeEventListener(SESION_EXPIRADA_EVENT, manejarExpiracion);
    };
  }, [mostrarAlerta, navigate]);

  useEffect(() => {
    let activo = true;
    obtenerJuegosApi()
      .then((lista) => {
        if (activo) {
          setJuegos(lista);
          setErrorJuegos(null);
        }
      })
      .catch((err) => {
        if (activo) {
          setErrorJuegos(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el catálogo desde la base de datos."
          );
        }
      })
      .finally(() => {
        if (activo) setCargandoJuegos(false);
      });
    return () => {
      activo = false;
    };
  }, [recargaCatalogo]);

  useEffect(() => {
    if (!usuarioActual) return;
    let activo = true;
    obtenerCarritoApi()
      .then((items) => {
        if (activo) setCarrito(items);
      })
      .catch(() => {
        if (activo) setCarrito([]);
      });
    return () => {
      activo = false;
    };
  }, [usuarioActual]);

  const agregarJuegoAlCarrito = async (
    juego: Juego,
    cantidad: number = 1
  ): Promise<boolean> => {
    if (!usuarioActual) {
      mostrarAlerta(
        "warning",
        "Debes iniciar sesión para agregar juegos a tu carrito."
      );
      setJuegoSeleccionado(null);
      navigate("/login");
      return false;
    }
    try {
      const nuevoCarrito = await agregarAlCarritoApi(juego.id, cantidad);
      setCarrito(nuevoCarrito);
      mostrarAlerta(
        "success",
        `${juego.nombre} (x${cantidad}) se agregó al carrito con éxito.`
      );
      return true;
    } catch (err) {
      mostrarAlerta(
        "danger",
        err instanceof Error ? err.message : "No se pudo agregar al carrito."
      );
      return false;
    }
  };

  const eliminarJuegoDelCarrito = async (itemId: number) => {
    try {
      const nuevoCarrito = await eliminarDelCarritoApi(itemId);
      setCarrito(nuevoCarrito);
    } catch (err) {
      mostrarAlerta(
        "danger",
        err instanceof Error ? err.message : "No se pudo eliminar del carrito."
      );
    }
  };

  const cambiarCantidad = async (itemId: number, cantidad: number) => {
    try {
      const nuevoCarrito = await cambiarCantidadCarritoApi(itemId, cantidad);
      setCarrito(nuevoCarrito);
    } catch (err) {
      mostrarAlerta(
        "danger",
        err instanceof Error ? err.message : "No se pudo actualizar la cantidad."
      );
    }
  };

  const vaciarElCarrito = async () => {
    try {
      await vaciarCarritoApi();
      setCarrito([]);
    } catch (err) {
      mostrarAlerta(
        "danger",
        err instanceof Error ? err.message : "No se pudo vaciar el carrito."
      );
    }
  };

  const confirmarPagoCheckout = async (
    payload: CheckoutPayload
  ): Promise<Boleta> => {
    const boleta = await finalizarCompraApi(payload);
    setCarrito([]);
    setRecargaCatalogo((v) => v + 1);
    mostrarAlerta(
      "success",
      `¡Compra #${boleta.numeroOrden} registrada exitosamente en PostgreSQL!`
    );
    return boleta;
  };

  const manejarIniciarSesionExitoso = (usuario: Usuario, destino: string) => {
    setUsuarioActual(usuario);
    mostrarAlerta("success", `¡Bienvenido, ${usuario.nombre}!`);
    navigate(destino);
  };

  const manejarCerrarSesion = () => {
    logoutUser();
    setUsuarioActual(null);
    setCarrito([]);
    navigate("/");
  };

  const totalUnidadesCarrito = cantidadTotalCarrito(carrito);
  const juegoDetalleActual = juegoSeleccionado
    ? juegos.find((j) => j.id === juegoSeleccionado.id) ?? juegoSeleccionado
    : null;

  return (
    <div className="d-flex flex-column min-vh-100">
      <ScrollToTop />

      <Navbar
        cantidadCarrito={totalUnidadesCarrito}
        alAbrirCarrito={() => setCarritoAbierto(true)}
        usuarioActual={usuarioActual}
        alCerrarSesion={manejarCerrarSesion}
      />

      <main className="container my-4 flex-grow-1">
        {alerta && (
          <Alerta tipo={alerta.tipo} alCerrar={() => setAlerta(null)}>
            {alerta.mensaje}
          </Alerta>
        )}

        {errorJuegos && (
          <Alerta tipo="danger" alCerrar={() => setErrorJuegos(null)}>
            {errorJuegos}
          </Alerta>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <Inicio
                juegos={juegos}
                cargando={cargandoJuegos}
                alComprar={(j) => void agregarJuegoAlCarrito(j, 1)}
                alSeleccionar={(j) => setJuegoSeleccionado(j)}
              />
            }
          />
          <Route
            path="/productos"
            element={
              <Catalogo
                juegos={juegos}
                cargando={cargandoJuegos}
                alComprar={(j) => void agregarJuegoAlCarrito(j, 1)}
                alSeleccionar={(j) => setJuegoSeleccionado(j)}
              />
            }
          />
          <Route
            path="/categorias"
            element={
              <Categorias
                juegos={juegos}
                cargando={cargandoJuegos}
                alComprar={(j) => void agregarJuegoAlCarrito(j, 1)}
                alSeleccionar={(j) => setJuegoSeleccionado(j)}
              />
            }
          />
          <Route
            path="/ofertas"
            element={
              <Ofertas
                juegos={juegos}
                cargando={cargandoJuegos}
                alComprar={(j) => void agregarJuegoAlCarrito(j, 1)}
                alSeleccionar={(j) => setJuegoSeleccionado(j)}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <Checkout
                usuarioActual={usuarioActual}
                carrito={carrito}
                alConfirmarPago={confirmarPagoCheckout}
              />
            }
          />
          <Route path="/nosotros" element={<SobreNosotros />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route
            path="/login"
            element={
              <Login alIniciarSesionExitoso={manejarIniciarSesionExitoso} />
            }
          />
          <Route path="/registro" element={<Registro />} />
          <Route path="/terminos" element={<TerminosCondiciones />} />
          <Route
            path="/admin"
            element={
              <AdminPanel
                usuarioActual={usuarioActual}
                alCerrarSesion={manejarCerrarSesion}
                alActualizarCatalogo={() => setRecargaCatalogo((v) => v + 1)}
              />
            }
          />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>

      {juegoDetalleActual && (
        <ModalDetalle
          key={juegoDetalleActual.id}
          juego={juegoDetalleActual}
          alCerrar={() => setJuegoSeleccionado(null)}
          alComprar={agregarJuegoAlCarrito}
          alIrCarrito={() => setCarritoAbierto(true)}
        />
      )}

      <CarritoModal
        abierto={carritoAbierto}
        carrito={carrito}
        usuarioActual={usuarioActual}
        alCerrar={() => setCarritoAbierto(false)}
        alCambiarCantidad={(id, cant) => void cambiarCantidad(id, cant)}
        alEliminar={(id) => void eliminarJuegoDelCarrito(id)}
        alVaciar={() => void vaciarElCarrito()}
      />

      <Footer
        usuarioActual={usuarioActual}
        alAbrirCarrito={() => setCarritoAbierto(true)}
      />
    </div>
  );
}

export default App;
