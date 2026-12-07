export interface Juego {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number;
  descuento: number;
  stock: number;
  stockCritico: number;
  categoria: string;
  imagen: string;
  gameplay: string;
  etiquetas: string[];
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface Usuario {
  id?: number;
  run: string;
  nombre: string;
  apellidos: string;
  correo: string;
  fechaNacimiento?: string;
  telefono?: string;
  region?: string;
  comuna?: string;
  direccion?: string;
  roles: string[];
}

export interface SesionAuth {
  token: string;
  usuario: Usuario;
}

export interface ItemCarrito {
  id: number;
  juegoId: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
  stock: number;
}

export interface DetalleBoleta {
  id: number;
  codigoJuego: string;
  nombreJuego: string;
  imagenJuego: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

export interface Boleta {
  id: number;
  numeroOrden: string;
  fecha: string;
  total: number;
  nombreCliente: string;
  correoCliente: string;
  direccionEntrega: string;
  regionEntrega: string;
  comunaEntrega: string;
  indicaciones: string;
  detalles: DetalleBoleta[];
}

export interface CheckoutPayload {
  direccionEntrega: string;
  regionEntrega: string;
  comunaEntrega: string;
  indicaciones?: string;
}

export interface RegisterPayload {
  run: string;
  nombre: string;
  apellidos: string;
  correo: string;
  password: string;
  fechaNacimiento?: string;
  telefono?: string;
  region: string;
  comuna: string;
  direccion: string;
}

export interface UsuarioPayload extends RegisterPayload {
  id?: number;
  rol: string;
}

interface JuegoBackend {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  descuento?: number;
  stock: number;
  stockCritico?: number;
  categoria: string;
  imagen: string;
  gameplay?: string;
  etiquetas?: string;
}

interface AuthResponseBackend {
  token: string;
  id: number;
  run: string;
  nombre: string;
  apellidos: string;
  correo: string;
  region?: string;
  comuna?: string;
  direccion?: string;
  telefono?: string;
  roles: string[];
}

const API_URL = "http://localhost:4040/api";
const SESSION_KEY = "vapro_sesion_jwt";
export const SESION_EXPIRADA_EVENT = "vapro:sesion-expirada";

export function esAdmin(usuario: Usuario | null): boolean {
  return Boolean(usuario?.roles.includes("ROLE_ADMIN"));
}

export function esVendedor(usuario: Usuario | null): boolean {
  return Boolean(usuario?.roles.includes("ROLE_VENDEDOR"));
}

export function tieneAccesoPanel(usuario: Usuario | null): boolean {
  return esAdmin(usuario) || esVendedor(usuario);
}

export function etiquetaRol(rol: string): string {
  switch (rol) {
    case "ROLE_ADMIN":
      return "Administrador";
    case "ROLE_VENDEDOR":
      return "Vendedor";
    default:
      return "Cliente";
  }
}

export function getSesion(): SesionAuth | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SesionAuth;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function getCurrentUser(): Usuario | null {
  return getSesion()?.usuario ?? null;
}

export function getAuthToken(): string | null {
  return getSesion()?.token ?? null;
}

export function setSesion(sesion: SesionAuth): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
}

export function logoutUser(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  requiereAuth = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else if (requiereAuth) {
    throw new Error("Debes iniciar sesión para realizar esta operación.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 && endpoint !== "/auth/login") {
      logoutUser();
      window.dispatchEvent(new Event(SESION_EXPIRADA_EVENT));
    }

    let mensaje = `Error ${response.status} al comunicarse con el servidor.`;
    try {
      const data = await response.json();
      if (data?.error) {
        mensaje = data.error;
      } else if (data?.message) {
        mensaje = data.message;
      }
    } catch {
      if (response.status === 401) {
        mensaje = "Tu sesión expiró o las credenciales no son válidas.";
      } else if (response.status === 403) {
        mensaje = "No tienes permisos suficientes para realizar esta acción.";
      }
    }
    throw new Error(mensaje);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

function mapJuego(j: JuegoBackend): Juego {
  const etiquetas =
    typeof j.etiquetas === "string" && j.etiquetas.trim() !== ""
      ? j.etiquetas
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [j.categoria || "General"];

  return {
    id: Number(j.id),
    codigo: j.codigo,
    nombre: j.nombre,
    descripcion: j.descripcion || "",
    precio: Number(j.precio),
    descuento: Number(j.descuento ?? 0),
    stock: Number(j.stock),
    stockCritico: Number(j.stockCritico ?? 0),
    categoria: j.categoria,
    imagen: j.imagen || "/Assets/logo.png",
    gameplay: j.gameplay || j.imagen || "/Assets/logo.png",
    etiquetas,
  };
}

function mapAuthResponse(res: AuthResponseBackend): SesionAuth {
  return {
    token: res.token,
    usuario: {
      id: res.id,
      run: res.run,
      nombre: res.nombre,
      apellidos: res.apellidos,
      correo: res.correo,
      region: res.region || "",
      comuna: res.comuna || "",
      direccion: res.direccion || "",
      telefono: res.telefono || "",
      roles: res.roles,
    },
  };
}

// --- Autenticación (/api/auth) ---

export async function loginApi(correo: string, password: string): Promise<SesionAuth> {
  const res = await apiFetch<AuthResponseBackend>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ correo, password }),
  });
  const sesion = mapAuthResponse(res);
  setSesion(sesion);
  return sesion;
}

export async function registrarApi(payload: RegisterPayload): Promise<SesionAuth> {
  const res = await apiFetch<AuthResponseBackend>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return mapAuthResponse(res);
}

// --- Juegos (/api/juegos) ---

export async function obtenerJuegosApi(): Promise<Juego[]> {
  const lista = await apiFetch<JuegoBackend[]>("/juegos");
  return lista.map(mapJuego);
}

export async function guardarJuegoApi(
  juego: Omit<Juego, "id"> & { id?: number },
  esEdicion: boolean
): Promise<Juego> {
  const body = {
    codigo: juego.codigo,
    nombre: juego.nombre,
    descripcion: juego.descripcion,
    precio: Number(juego.precio),
    descuento: Number(juego.descuento ?? 0),
    stock: Number(juego.stock),
    stockCritico: Number(juego.stockCritico ?? 0),
    categoria: juego.categoria,
    imagen: juego.imagen,
    gameplay: juego.gameplay || juego.imagen,
    etiquetas: juego.etiquetas.join(", "),
  };

  const endpoint = esEdicion && juego.id ? `/juegos/${juego.id}` : "/juegos";
  const method = esEdicion && juego.id ? "PUT" : "POST";

  const guardado = await apiFetch<JuegoBackend>(
    endpoint,
    { method, body: JSON.stringify(body) },
    true
  );
  return mapJuego(guardado);
}

export async function eliminarJuegoApi(id: number): Promise<void> {
  await apiFetch<void>(`/juegos/${id}`, { method: "DELETE" }, true);
}

// --- Categorías (/api/categorias) ---

export async function obtenerCategoriasApi(): Promise<Categoria[]> {
  return apiFetch<Categoria[]>("/categorias");
}

export async function guardarCategoriaApi(
  categoria: { id?: number; nombre: string; descripcion: string },
  esEdicion: boolean
): Promise<Categoria> {
  const endpoint =
    esEdicion && categoria.id ? `/categorias/${categoria.id}` : "/categorias";
  const method = esEdicion && categoria.id ? "PUT" : "POST";

  return apiFetch<Categoria>(
    endpoint,
    {
      method,
      body: JSON.stringify({
        nombre: categoria.nombre,
        descripcion: categoria.descripcion,
      }),
    },
    true
  );
}

export async function eliminarCategoriaApi(id: number): Promise<void> {
  await apiFetch<void>(`/categorias/${id}`, { method: "DELETE" }, true);
}

// --- Usuarios (/api/usuarios) ---

export async function obtenerUsuariosApi(): Promise<Usuario[]> {
  return apiFetch<Usuario[]>("/usuarios", {}, true);
}

export async function guardarUsuarioApi(
  usuario: UsuarioPayload,
  esEdicion: boolean
): Promise<Usuario> {
  const endpoint = esEdicion && usuario.id ? `/usuarios/${usuario.id}` : "/usuarios";
  const method = esEdicion && usuario.id ? "PUT" : "POST";

  return apiFetch<Usuario>(
    endpoint,
    {
      method,
      body: JSON.stringify(usuario),
    },
    true
  );
}

export async function eliminarUsuarioApi(id: number): Promise<void> {
  await apiFetch<void>(`/usuarios/${id}`, { method: "DELETE" }, true);
}

// --- Carrito y Checkout (/api/carrito) ---

export async function obtenerCarritoApi(): Promise<ItemCarrito[]> {
  return apiFetch<ItemCarrito[]>("/carrito", {}, true);
}

export async function agregarAlCarritoApi(
  juegoId: number,
  cantidad = 1
): Promise<ItemCarrito[]> {
  return apiFetch<ItemCarrito[]>(
    "/carrito",
    {
      method: "POST",
      body: JSON.stringify({ juegoId, cantidad }),
    },
    true
  );
}

export async function cambiarCantidadCarritoApi(
  itemId: number,
  cantidad: number
): Promise<ItemCarrito[]> {
  return apiFetch<ItemCarrito[]>(
    `/carrito/${itemId}`,
    {
      method: "PUT",
      body: JSON.stringify({ cantidad }),
    },
    true
  );
}

export async function eliminarDelCarritoApi(itemId: number): Promise<ItemCarrito[]> {
  return apiFetch<ItemCarrito[]>(`/carrito/${itemId}`, { method: "DELETE" }, true);
}

export async function vaciarCarritoApi(): Promise<void> {
  await apiFetch<void>("/carrito", { method: "DELETE" }, true);
}

export async function finalizarCompraApi(payload: CheckoutPayload): Promise<Boleta> {
  return apiFetch<Boleta>(
    "/carrito/checkout",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    true
  );
}

export function cantidadTotalCarrito(items: ItemCarrito[]): number {
  return items.reduce((acc, item) => acc + item.cantidad, 0);
}

// --- Boletas / Órdenes (/api/boletas) ---

export async function obtenerBoletasApi(): Promise<Boleta[]> {
  return apiFetch<Boleta[]>("/boletas", {}, true);
}

export async function obtenerMisBoletasApi(): Promise<Boleta[]> {
  return apiFetch<Boleta[]>("/boletas/mis-boletas", {}, true);
}
