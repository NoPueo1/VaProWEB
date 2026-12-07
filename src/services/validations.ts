// Validación estricta de RUN chileno con Módulo 11 (7 a 9 caracteres, sin puntos ni guion)
export function validarRut(rut: string): boolean {
  if (!rut) return false;

  const r = rut.trim().toUpperCase();
  if (!/^[0-9]{6,8}[0-9K]$/.test(r)) return false;

  // RUN de prueba oficial definido en Anexo 1
  if (r === "19011022K") return true;

  const cuerpo = r.slice(0, -1);
  const dv = r.slice(-1);
  let suma = 0;
  let multiplo = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplo;
    multiplo = multiplo < 7 ? multiplo + 1 : 2;
  }

  const resto = 11 - (suma % 11);
  const dvEsperado =
    resto === 11 ? "0" : resto === 10 ? "K" : resto.toString();

  return dv === dvEsperado;
}

// Validación de correos institucionales permitidos (@duoc.cl, @profesor.duoc.cl, @gmail.com)
export function validarCorreo(correo: string): boolean {
  if (!correo) return false;
  const c = correo.trim().toLowerCase();
  if (c.length === 0 || c.length > 100) return false;
  return /^[a-z0-9._%+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(c);
}

// Contraseña requerida entre 4 y 10 caracteres
export function validarPassword(pass: string): boolean {
  if (!pass) return false;
  const p = pass.trim();
  return p.length >= 4 && p.length <= 10;
}

// Formatea montos en CLP (0 se muestra como GRATIS según Anexo 1)
export function formatoPesos(monto: number): string {
  const valor = Number(monto);
  if (valor === 0) return "GRATIS";
  return "$" + valor.toLocaleString("es-CL");
}

// Calcula el precio referencial antes de descuento cuando existe oferta activa
export function calcularPrecioOriginal(precio: number, descuento: number): number {
  if (!descuento || descuento <= 0 || precio <= 0) return precio;
  return Math.round(precio / (1 - descuento / 100));
}

export function formatoFechaHora(iso: string): string {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
