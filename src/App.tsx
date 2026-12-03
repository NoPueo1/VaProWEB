import { useState, useEffect, useCallback } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Inicio from "./components/Inicio";
import Catalogo from "./components/Catalogo";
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
  type Juego,
  type ItemCarrito,
  type Usuario,
} from "./services/api";

function App() {
  const navigate = useNavigate();

  const [juegos, setJuegos] = useState<Juego[]>([]);
  const [cargandoJuegos, setCargandoJuegos] = useState<boolean>(true);
  const [errorJuegos, setErrorJuegos] = useState<string | null>(null);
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

  const refrescarCatalogo = useCallback(async () => {
    try {
      const lista = await obtenerJuegosApi();
      setJuegos(lista);
      setErrorJuegos(null);
    } catch (err) {
      setErrorJuegos(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el catálogo desde la base de datos."
      );
    } finally {
      setCargandoJuegos(false);
    }
  }, []);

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
  }, []);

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

  const agregarJuegoAlCarrito = async (juego: Juego, cantidad: number = 1) => {
    if (!usuarioActual) {
      mostrarAlerta(
        "warning",
        "Debes iniciar sesión para agregar juegos a tu carrito."
      );
      setJuegoSeleccionado(null);
      navigate("/login");
      return;
    }
    try {
      const nuevoCarrito = await agregarAlCarritoApi(juego.id, cantidad);
      setCarrito(nuevoCarrito);
      mostrarAlerta(
        "success",
        `${juego.nombre} (x${cantidad}) se agregó al carrito con éxito.`
      );
    } catch (err) {
      mostrarAlerta(
        "danger",
        err instanceof Error ? err.message : "No se pudo agregar al carrito."
      );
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

  const finalizarCompra = async () => {
    try {
      await finalizarCompraApi();
      setCarrito([]);
      setCarritoAbierto(false);
      await refrescarCatalogo();
      mostrarAlerta(
        "success",
        `¡Compra exitosa, ${usuarioActual?.nombre ?? ""}! Tus juegos ya están disponibles.`
      );
    } catch (err) {
      mostrarAlerta(
        "danger",
        err instanceof Error ? err.message : "No se pudo procesar la compra."
      );
    }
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
  const juegosDestacados = juegos.slice(0, 3);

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
                juegosDestacados={juegosDestacados}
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
                alActualizarCatalogo={() => void refrescarCatalogo()}
              />
            }
          />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>

      {juegoSeleccionado && (
        <ModalDetalle
          key={juegoSeleccionado.id}
          juego={juegoSeleccionado}
          alCerrar={() => setJuegoSeleccionado(null)}
          alComprar={(j, cant) => void agregarJuegoAlCarrito(j, cant)}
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
        alFinalizarCompra={() => void finalizarCompra()}
      />

      <Footer
        usuarioActual={usuarioActual}
        alAbrirCarrito={() => setCarritoAbierto(true)}
      />
    </div>
  );
}

export default App;
